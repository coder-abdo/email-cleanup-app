import { prisma } from '../../utils/db'
import { callGmailApi, getActiveUserToken } from '../../utils/gmail'

export default defineEventHandler(async (event) => {
  try {
    const tokenData = await getActiveUserToken(event)
    const user = await prisma.user.findUnique({
      where: { email: tokenData.email }
    })

    if (!user) {
      throw createError({ statusCode: 404, message: 'User not found' })
    }

    // 1. Fetch unread emails older than 30 days (cap at 200)
    const unreadRes = await callGmailApi(event, 'messages', {
      params: { q: 'is:unread older_than:30d', maxResults: 200 }
    })
    const unreadIds = (unreadRes.messages || []).map((m: any) => m.id)

    // 2. Fetch unread newsletters (cap at 200)
    const newsletterRes = await callGmailApi(event, 'messages', {
      params: { q: 'is:unread "unsubscribe"', maxResults: 200 }
    })
    const newsletterIds = (newsletterRes.messages || []).map((m: any) => m.id)

    // Deduplicate IDs
    const targetIds = Array.from(new Set([...unreadIds, ...newsletterIds]))

    if (targetIds.length > 0) {
      console.log(`Purging (trashing) ${targetIds.length} messages for ${tokenData.email}...`)
      
      // 3. Send batch modify request to Gmail API to move messages to Trash
      await callGmailApi(event, 'messages/batchModify', {
        method: 'POST',
        body: {
          ids: targetIds,
          addLabelIds: ['TRASH'],
          removeLabelIds: ['INBOX']
        }
      })

      // 4. Cache reset stats in the database
      await prisma.emailStat.create({
        data: {
          userId: user.id,
          totalNeglected: 0,
          unreadOver30Days: 0,
          newslettersUnopened: 0,
          spaceSavedMB: 0.0
        }
      })
    }

    return {
      success: true,
      purgedCount: targetIds.length
    }
  } catch (error: any) {
    console.error('Error in purge endpoint:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      message: error.message || 'Failed to complete inbox purge.'
    })
  }
})
