import type { H3Event } from 'h3'
import { prisma } from './db'
import { GOOGLE_TOKEN_URL } from './oauth.constants'
import { encrypt, decrypt } from './crypto'

export interface GmailToken {
  accessToken: string
  email: string
}

/**
 * Retrieve the active user from the database based on their session cookie.
 */
export async function getActiveUserToken(event: H3Event): Promise<GmailToken> {
  const sessionToken = getCookie(event, 'session_token')
  if (!sessionToken) {
    throw createError({
      statusCode: 401,
      statusMessage: 'No active session found. Please connect your account.'
    })
  }

  const session = await prisma.session.findUnique({
    where: { token: sessionToken },
    include: { user: true }
  })

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {})
    }
    deleteCookie(event, 'session_token')
    throw createError({
      statusCode: 401,
      statusMessage: 'Session expired. Please sign in again.'
    })
  }

  return {
    accessToken: decrypt(session.user.accessToken),
    email: session.user.email
  }
}

/**
 * Exchange the stored refresh token for a fresh Google access token.
 */
export async function refreshUserToken(email: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { email }
  })

  if (!user || !user.refreshToken) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Authentication credentials expired. Please sign in again.'
    })
  }

  // Decrypt refresh token to send to Google
  const decryptedRefreshToken = decrypt(user.refreshToken)
  const config = useRuntimeConfig()

  try {
    const response: any = await $fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      body: {
        client_id: config.googleClientId,
        client_secret: config.googleClientSecret,
        refresh_token: decryptedRefreshToken,
        grant_type: 'refresh_token'
      }
    })

    const newAccessToken = response.access_token
    const encryptedAccessToken = encrypt(newAccessToken)
    const encryptedRefreshToken = response.refresh_token ? encrypt(response.refresh_token) : undefined

    await prisma.user.update({
      where: { email },
      data: {
        accessToken: encryptedAccessToken,
        ...(encryptedRefreshToken ? { refreshToken: encryptedRefreshToken } : {})
      }
    })

    return newAccessToken
  } catch (error) {
    console.error('Error refreshing Google token:', error)
    throw createError({
      statusCode: 401,
      statusMessage: 'Google authentication session expired. Please reconnect your account.'
    })
  }
}

/**
 * Make an authenticated call to the Gmail API.
 * Automatically handles 401 Unauthorized by refreshing the token and retrying.
 */
export async function callGmailApi(event: H3Event, endpoint: string, options: any = {}): Promise<any> {
  const tokenData = await getActiveUserToken(event)
  let token = tokenData.accessToken

  try {
    return await $fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    })
  } catch (error: any) {
    if (error.status === 401) {
      console.log(`Access token expired for ${tokenData.email}. Attempting to refresh...`)
      token = await refreshUserToken(tokenData.email)
      
      return await $fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${endpoint}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          ...options.headers
        }
      })
    }
    if (error.data) {
      console.error('Gmail API Error Details:', JSON.stringify(error.data, null, 2))
    }
    throw error
  }
}

