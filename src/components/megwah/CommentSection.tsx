'use client'

import React, { useState } from 'react'
import { CheckCircle2, MessageSquare } from 'lucide-react'
import type { Comment } from '@/payload-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatDateTime } from '@/utilities/formatDateTime'
import { getClientSideURL } from '@/utilities/getURL'

interface Props {
  postId: string
  initialComments: Array<Pick<Comment, 'id' | 'authorName' | 'website' | 'body' | 'createdAt'>>
}

const STORAGE_KEY = 'megwah_commenter_profile'

function loadSavedCommenterProfile(): {
  authorName: string
  authorEmail: string
  website: string
  rememberMe: boolean
} {
  if (typeof window === 'undefined') {
    return { authorName: '', authorEmail: '', website: '', rememberMe: false }
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      return {
        authorName: parsed.authorName || '',
        authorEmail: parsed.authorEmail || '',
        website: parsed.website || '',
        rememberMe: true,
      }
    }
  } catch {
    // ignore storage errors
  }
  return { authorName: '', authorEmail: '', website: '', rememberMe: false }
}

export const CommentSection: React.FC<Props> = ({ postId, initialComments }) => {
  const initialProfile = loadSavedCommenterProfile()
  const [authorName, setAuthorName] = useState(initialProfile.authorName)
  const [authorEmail, setAuthorEmail] = useState(initialProfile.authorEmail)
  const [website, setWebsite] = useState(initialProfile.website)
  const [body, setBody] = useState('')
  const [rememberMe, setRememberMe] = useState(initialProfile.rememberMe)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setErrorMsg(null)

    try {
      if (rememberMe) {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ authorName, authorEmail, website }),
        )
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }

      const res = await fetch(`${getClientSideURL()}/api/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          post: postId,
          authorName,
          authorEmail,
          website: website || undefined,
          body,
        }),
      })

      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json?.errors?.[0]?.message || 'Unable to post comment right now.')
      }

      setBody('')
      setSubmitted(true)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mt-16 pt-12 border-t border-border">
      <div className="flex items-center gap-2.5 mb-8">
        <MessageSquare className="h-5 w-5 text-leaf-600" />
        <h2 className="text-2xl font-extrabold text-canopy-950 dark:text-white">
          Community Discussion ({initialComments.length})
        </h2>
      </div>

      {initialComments.length > 0 && (
        <div className="space-y-4 mb-10">
          {initialComments.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-bold text-card-foreground">{c.authorName}</span>
                {c.createdAt && (
                  <time className="text-xs text-muted-foreground" dateTime={c.createdAt}>
                    {formatDateTime(c.createdAt)}
                  </time>
                )}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Leave a Reply Form */}
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-xs">
        <h3 className="text-xl font-bold text-card-foreground mb-1">Leave a Reply</h3>
        <p className="text-xs text-muted-foreground mb-6">
          Your email address will not be published. Comments are moderated before appearing publicly.
        </p>

        {submitted ? (
          <div className="flex items-start gap-3 rounded-xl bg-leaf-400/15 border border-leaf-600/30 p-5 text-sm text-foreground">
            <CheckCircle2 className="h-5 w-5 text-leaf-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Thank you for sharing your thoughts!</p>
              <p className="text-muted-foreground mt-0.5">
                Your comment has been received and will appear once approved by a Meg Wah moderator.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMsg && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {errorMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="comment-name">Name *</Label>
                <Input
                  id="comment-name"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment-email">Email *</Label>
                <Input
                  id="comment-email"
                  type="email"
                  required
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comment-website">Website (Optional)</Label>
              <Input
                id="comment-website"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="comment-body">Comment *</Label>
              <Textarea
                id="comment-body"
                required
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share your reflection or question..."
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-border text-canopy-800 focus:ring-leaf-600"
              />
              <span>Save my name, email, and website in this browser for the next time I comment.</span>
            </label>

            <Button type="submit" disabled={submitting} className="rounded-full px-7 font-bold">
              {submitting ? 'Submitting...' : 'Post Comment'}
            </Button>
          </form>
        )}
      </div>
    </section>
  )
}
