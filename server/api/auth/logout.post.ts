import { prisma } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const sessionToken = getCookie(event, 'session_token')
  
  if (sessionToken) {
    // Delete session from DB
    await prisma.session.delete({
      where: { token: sessionToken }
    }).catch(() => {
      // Ignore if session was already deleted or doesn't exist
    })
    
    // Clear session cookie
    deleteCookie(event, 'session_token')
  }

  return { success: true }
})

