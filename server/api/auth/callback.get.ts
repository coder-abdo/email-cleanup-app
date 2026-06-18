import crypto from 'node:crypto'
import { prisma } from '../../utils/db'
import { GOOGLE_TOKEN_URL, GOOGLE_USERINFO_URL } from '../../utils/oauth.constants'
import type { GoogleTokenResponse, GoogleUserProfile } from '../../utils/oauth.types'
import { encrypt } from '../../utils/crypto'

/**
 * Exchange the authorization code for a Google access token.
 */
async function exchangeCodeForToken(code: string, config: ReturnType<typeof useRuntimeConfig>) {
  return await $fetch<GoogleTokenResponse>(GOOGLE_TOKEN_URL, {
    method: 'POST',
    body: {
      code,
      client_id: config.googleClientId,
      client_secret: config.googleClientSecret,
      redirect_uri: config.appRedirectUri,
      grant_type: 'authorization_code'
    }
  })
}

/**
 * Fetch the authenticated user's Google profile information.
 */
async function fetchGoogleUserProfile(accessToken: string) {
  return await $fetch<GoogleUserProfile>(GOOGLE_USERINFO_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  })
}

export default defineEventHandler(async (event) => {
    const query = getQuery(event)
    const config = useRuntimeConfig()
    const code = query.code as string
    const state = query.state as string

    // 1. Verify state parameter to prevent CSRF attacks
    const cookieState = getCookie(event, 'oauth_state')
    deleteCookie(event, 'oauth_state') // Short-lived single-use cookie

    if (!state || !cookieState || state !== cookieState) {
        throw createError({
            statusCode: 403,
            statusMessage: 'Security check failed: State verification failed (CSRF protection)'
        })
    }

    if (!code) {
        throw createError({ statusCode: 400, message: 'Authorization code missing' })
    }

    const tokenResponse = await exchangeCodeForToken(code, config)
    const userProfile = await fetchGoogleUserProfile(tokenResponse.access_token)

    // 2. Encrypt tokens at rest
    const encryptedAccessToken = encrypt(tokenResponse.access_token)
    const encryptedRefreshToken = tokenResponse.refresh_token ? encrypt(tokenResponse.refresh_token) : undefined

    const user = await prisma.user.upsert({
        where: { email: userProfile.email },
        update: {
            accessToken: encryptedAccessToken,
            ...(encryptedRefreshToken ? { refreshToken: encryptedRefreshToken } : {})
        },
        create: {
            email: userProfile.email,
            accessToken: encryptedAccessToken,
            refreshToken: encryptedRefreshToken
        }
    })

    // 3. Establish database session
    const sessionToken = crypto.randomBytes(32).toString('hex')
    const maxAge = 7 * 24 * 60 * 60 // 7 days in seconds
    const expiresAt = new Date(Date.now() + maxAge * 1000)

    await prisma.session.create({
        data: {
            userId: user.id,
            token: sessionToken,
            expiresAt
        }
    })

    // 4. Set HttpOnly cookie
    setCookie(event, 'session_token', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge,
        path: '/'
    })

    return sendRedirect(event, '/dashboard')
})