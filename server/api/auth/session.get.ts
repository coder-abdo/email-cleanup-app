import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const sessionToken = getCookie(event, 'session_token')
  if (!sessionToken) {
    return { authenticated: false }
  }

  try {
    const session = await prisma.session.findUnique({
      where: { token: sessionToken },
      include: {
        user: {
          select: {
            email: true
          }
        }
      }
    })

    if (!session || session.expiresAt < new Date()) {
      // Clean up expired session if found
      if (session) {
        await prisma.session.delete({ where: { id: session.id } }).catch(() => {})
      }
      deleteCookie(event, 'session_token')
      return { authenticated: false }
    }

    return {
      authenticated: true,
      email: session.user.email
    }
  } catch (error) {
    console.error('Error fetching session:', error)
    return { authenticated: false }
  }
})
