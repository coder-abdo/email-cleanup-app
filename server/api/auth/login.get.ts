import crypto from 'node:crypto'

export default defineEventHandler((event) => {
    const config = useRuntimeConfig()
    const state = crypto.randomBytes(16).toString('hex')

    // Set a short-lived secure cookie for CSRF state validation
    setCookie(event, 'oauth_state', state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 600, // 10 minutes
        path: '/'
    })

    const googleAuthUrl = 'https://accounts.google.com/o/oauth2/v2/auth'
    const params = new URLSearchParams({
        client_id: config.googleClientId,
        redirect_uri: config.appRedirectUri,
        response_type: 'code',
        scope: 'https://www.googleapis.com/auth/gmail.modify https://www.googleapis.com/auth/userinfo.email',
        access_type: 'offline',
        prompt: 'consent',
        state
    })

    return sendRedirect(event, `${googleAuthUrl}?${params.toString()}`)
})