import { EmailClient, type EmailAddress } from '@azure/communication-email'
import type { EmailAdapter, SendEmailOptions } from 'payload'

type AddressInput = SendEmailOptions['to']

/**
 * Parses a single email address string or Nodemailer Address object into an
 * Azure Communication Services `{ address, displayName? }` entry.
 *
 * Azure ACS strictly rejects RFC 5322 `"Display Name" <user@domain.com>` strings
 * inside the `address` field (`InvalidEmailAddress`), requiring the bare email in
 * `address` and any display name in `displayName`.
 */
function parseSingleAddress(raw: unknown): EmailAddress | null {
  if (!raw) return null

  if (typeof raw === 'object' && 'address' in raw) {
    const obj = raw as { address?: unknown; name?: unknown }
    const parsed = typeof obj.address === 'string' ? parseSingleAddress(obj.address) : null
    if (!parsed) return null
    const displayName =
      typeof obj.name === 'string' && obj.name.trim()
        ? obj.name.trim().replace(/Meg\s*Wah/gi, 'Meg Wah')
        : parsed.displayName
    return displayName ? { address: parsed.address, displayName } : { address: parsed.address }
  }

  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null

  // Match `"Display Name" <email@domain.com>` or `Display Name <email@domain.com>`
  const angleMatch = trimmed.match(/^(?:"?([^"<]*)"?\s*)?<([^>\s]+@[^>\s]+)>$/)
  if (angleMatch) {
    const displayName = angleMatch[1]?.trim().replace(/Meg\s*Wah/gi, 'Meg Wah')
    const address = angleMatch[2].trim()
    return displayName ? { address, displayName } : { address }
  }

  // Bare email address
  if (/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(trimmed)) {
    return { address: trimmed }
  }

  return null
}

/**
 * Normalizes Payload/Nodemailer `to`, `cc`, `bcc`, or `replyTo` fields (which may be a
 * single string, comma-separated string, Address object, or array) into Azure ACS EmailAddress[].
 */
function parseEmailAddresses(input: AddressInput): EmailAddress[] {
  if (!input) return []

  const list = Array.isArray(input) ? input : [input]
  const results: EmailAddress[] = []

  for (const item of list) {
    if (typeof item === 'string' && item.includes(',')) {
      // Split comma-separated lists while respecting quoted display names
      const parts = item.match(/(?:[^,"]+|"[^"]*")+/g) || [item]
      for (const part of parts) {
        const parsed = parseSingleAddress(part)
        if (parsed) results.push(parsed)
      }
    } else {
      const parsed = parseSingleAddress(item)
      if (parsed) results.push(parsed)
    }
  }

  return results
}

/**
 * Payload CMS Email Adapter powered by Microsoft Azure Communication Services (ACS).
 * Falls back cleanly to Payload logger output in local development when ACS_CONNECTION_STRING is unset.
 */
export const azureCommunicationEmailAdapter = (): EmailAdapter => {
  const adapter: EmailAdapter = ({ payload }) => {
    const parsedDefaultSender = parseSingleAddress(
      process.env.ACS_SENDER_ADDRESS || 'DoNotReply@megwah.org',
    )
    const defaultFromAddress = parsedDefaultSender?.address || 'DoNotReply@megwah.org'
    const defaultFromName = 'Meg Wah (My Earth)'
    const connectionString = process.env.ACS_CONNECTION_STRING

    const client = connectionString ? new EmailClient(connectionString) : null

    return {
      name: 'azure-communication-services',
      defaultFromAddress,
      defaultFromName,
      sendEmail: async (message: SendEmailOptions) => {
        const to = parseEmailAddresses(message.to)
        const cc = parseEmailAddresses(message.cc)
        const bcc = parseEmailAddresses(message.bcc)
        const replyTo = parseEmailAddresses(message.replyTo)

        if (!client) {
          payload.logger.info({
            msg: '[Dev Email Preview - ACS_CONNECTION_STRING not set]',
            to: to.map((r) => r.address),
            subject: message.subject,
          })
          return { simulated: true }
        }

        if (to.length === 0) {
          payload.logger.warn({
            msg: 'Skipping ACS email send: no valid recipient email address provided',
            rawTo: message.to,
            subject: message.subject,
          })
          return { skipped: true }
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
            to,
            ...(cc.length > 0 ? { cc } : {}),
            ...(bcc.length > 0 ? { bcc } : {}),
          },
          ...(replyTo.length > 0 ? { replyTo } : {}),
        })

        return await poller.pollUntilDone()
      },
    }
  }

  return adapter
}
