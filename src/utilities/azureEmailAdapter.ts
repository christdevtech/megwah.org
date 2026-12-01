import { EmailClient } from '@azure/communication-email'
import type { EmailAdapter, SendEmailOptions } from 'payload'

/**
 * Payload CMS Email Adapter powered by Microsoft Azure Communication Services (ACS).
 * Falls back cleanly to Payload logger output in local development when ACS_CONNECTION_STRING is unset.
 */
export const azureCommunicationEmailAdapter = (): EmailAdapter => {
  const adapter: EmailAdapter = ({ payload }) => {
    const defaultFromAddress = process.env.ACS_SENDER_ADDRESS || 'DoNotReply@megwah.org'
    const defaultFromName = 'Meg Wah (My Earth)'
    const connectionString = process.env.ACS_CONNECTION_STRING

    const client = connectionString ? new EmailClient(connectionString) : null

    return {
      name: 'azure-communication-services',
      defaultFromAddress,
      defaultFromName,
      sendEmail: async (message: SendEmailOptions) => {
        const recipients = Array.isArray(message.to)
          ? message.to.map((addr) => (typeof addr === 'string' ? { address: addr } : { address: String(addr) }))
          : message.to
            ? [{ address: String(message.to) }]
            : []

        if (!client) {
          payload.logger.info({
            msg: '[Dev Email Preview - ACS_CONNECTION_STRING not set]',
            to: recipients.map((r) => r.address),
            subject: message.subject,
          })
          return { simulated: true }
        }

        const subject = message.subject || 'Notification from Meg Wah'
        const content =
          typeof message.html === 'string'
            ? {
                subject,
                html: message.html,
                plainText: typeof message.text === 'string' ? message.text : undefined,
              }
            : {
                subject,
                plainText: typeof message.text === 'string' ? message.text : '',
              }

        const poller = await client.beginSend({
          senderAddress: defaultFromAddress,
          content,
          recipients: {
            to: recipients,
          },
          replyTo: message.replyTo
            ? [
                {
                  address:
                    typeof message.replyTo === 'string'
                      ? message.replyTo
                      : String(message.replyTo),
                },
              ]
            : undefined,
        })

        return await poller.pollUntilDone()
      },
    }
  }

  return adapter
}
