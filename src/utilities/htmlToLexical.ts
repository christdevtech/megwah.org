/**
 * Pure TypeScript HTML-to-Payload-Lexical AST converter for migrating WordPress & Elementor HTML
 * cleanly into Payload CMS 3.x Lexical RichText fields without runtime DOM dependencies.
 */

export interface LexicalTextNode {
  type: 'text'
  detail: number
  format: number
  mode: 'normal'
  style: string
  text: string
  version: 1
  [k: string]: unknown
}

export interface LexicalLinebreakNode {
  type: 'linebreak'
  version: 1
  [k: string]: unknown
}

export interface LexicalLinkNode {
  type: 'link'
  children: Array<LexicalTextNode | LexicalLinebreakNode>
  direction: 'ltr'
  fields: {
    linkType: 'custom'
    newTab: boolean
    url: string
  }
  format: ''
  indent: 0
  version: 3
  [k: string]: unknown
}

export type InlineLexicalNode = LexicalTextNode | LexicalLinebreakNode | LexicalLinkNode

export interface LexicalParagraphNode {
  type: 'paragraph'
  children: InlineLexicalNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  textFormat: number
  version: 1
  [k: string]: unknown
}

export interface LexicalHeadingNode {
  type: 'heading'
  tag: 'h1' | 'h2' | 'h3' | 'h4'
  children: InlineLexicalNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  version: 1
  [k: string]: unknown
}

export interface LexicalListItemNode {
  type: 'listitem'
  value: number
  checked?: boolean
  children: InlineLexicalNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  version: 1
  [k: string]: unknown
}

export interface LexicalListNode {
  type: 'list'
  listType: 'bullet' | 'number'
  start: 1
  tag: 'ul' | 'ol'
  children: LexicalListItemNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  version: 1
  [k: string]: unknown
}

export interface LexicalQuoteNode {
  type: 'quote'
  children: InlineLexicalNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  version: 1
  [k: string]: unknown
}

export type BlockLexicalNode =
  | LexicalParagraphNode
  | LexicalHeadingNode
  | LexicalListNode
  | LexicalQuoteNode

export interface LexicalRootDocument {
  root: {
    type: 'root'
    children: BlockLexicalNode[]
    direction: 'ltr'
    format: ''
    indent: 0
    version: 1
  }
  [k: string]: unknown
}

const HTML_ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#039;': "'",
  '&apos;': "'",
  '&#8211;': '–',
  '&#8212;': '—',
  '&#8216;': '‘',
  '&#8217;': '’',
  '&#8220;': '“',
  '&#8221;': '”',
  '&#8230;': '…',
  '&ndash;': '–',
  '&mdash;': '—',
  '&lsquo;': '‘',
  '&rsquo;': '’',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&hellip;': '…',
}

export function decodeHtmlEntities(input: string): string {
  if (!input) return ''
  let decoded = input.replace(
    /&(?:nbsp|amp|lt|gt|quot|apos|ndash|mdash|lsquo|rsquo|ldquo|rdquo|hellip|#039|#8211|#8212|#8216|#8217|#8220|#8221|#8230);/gi,
    (match) => HTML_ENTITIES[match.toLowerCase()] ?? match,
  )
  decoded = decoded.replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
  decoded = decoded.replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  )
  return decoded
}

export function stripHtmlToPlainText(html: string): string {
  if (!html) return ''
  return decodeHtmlEntities(
    html
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim()
}

function makeTextNode(text: string, format = 0): LexicalTextNode {
  return {
    type: 'text',
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    version: 1,
  }
}

function parseInlineHtml(raw: string): InlineLexicalNode[] {
  const nodes: InlineLexicalNode[] = []
  if (!raw) return nodes

  // Normalize linebreaks
  const cleaned = raw
    .replace(/<img[^>]*>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/\r\n/g, '\n')

  // Tokenize anchor links, formatting tags, and br tags
  const linkRegex = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi
  let lastIndex = 0
  let match: RegExpExecArray | null

  const pushFormattedSegment = (segment: string) => {
    const parts = segment.split(/(<br\s*\/?>)/gi)
    for (const part of parts) {
      if (/^<br\s*\/?>$/i.test(part)) {
        nodes.push({ type: 'linebreak', version: 1 })
        continue
      }
      // Check simple bold/italic/underline wrappers or strip remaining inline tags
      const subRegex = /<(strong|b|em|i|u)\b[^>]*>([\s\S]*?)<\/\1>/gi
      let subLast = 0
      let subMatch: RegExpExecArray | null
      while ((subMatch = subRegex.exec(part)) !== null) {
        const before = stripInlineTags(part.slice(subLast, subMatch.index))
        if (before) nodes.push(makeTextNode(before, 0))

        const tag = subMatch[1].toLowerCase()
        const fmt = tag === 'strong' || tag === 'b' ? 1 : tag === 'em' || tag === 'i' ? 2 : 8
        const inner = stripInlineTags(subMatch[2])
        if (inner) nodes.push(makeTextNode(inner, fmt))
        subLast = subRegex.lastIndex
      }
      const tail = stripInlineTags(part.slice(subLast))
      if (tail) nodes.push(makeTextNode(tail, 0))
    }
  }

  while ((match = linkRegex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      pushFormattedSegment(cleaned.slice(lastIndex, match.index))
    }
    const attrs = match[1] || ''
    const hrefMatch = attrs.match(/href=["']([^"']+)["']/i)
    const targetBlank = /target=["']_blank["']/i.test(attrs)
    const linkText = stripInlineTags(match[2] || '')
    const href = hrefMatch?.[1]?.trim()

    if (href && linkText && !href.startsWith('javascript:')) {
      nodes.push({
        type: 'link',
        version: 3,
        direction: 'ltr',
        format: '',
        indent: 0,
        fields: {
          linkType: 'custom',
          newTab: targetBlank || /^https?:\/\//i.test(href),
          url: decodeHtmlEntities(href),
        },
        children: [makeTextNode(linkText, 0)],
      })
    } else if (linkText) {
      nodes.push(makeTextNode(linkText, 0))
    }

    lastIndex = linkRegex.lastIndex
  }

  if (lastIndex < cleaned.length) {
    pushFormattedSegment(cleaned.slice(lastIndex))
  }

  return nodes
}

function stripInlineTags(fragment: string): string {
  return decodeHtmlEntities(fragment.replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ')
}

export function createParagraphNode(text: string, format = 0): LexicalParagraphNode {
  return {
    type: 'paragraph',
    children: [makeTextNode(text, format)],
    direction: 'ltr',
    format: '',
    indent: 0,
    textFormat: format,
    version: 1,
  }
}

export function createHeadingNode(
  text: string,
  tag: 'h1' | 'h2' | 'h3' | 'h4' = 'h2',
): LexicalHeadingNode {
  return {
    type: 'heading',
    tag,
    children: [makeTextNode(text, 0)],
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  }
}

export function plainTextParagraphsToLexical(paragraphs: string[]): LexicalRootDocument {
  const children: BlockLexicalNode[] = paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => createParagraphNode(p))

  return {
    root: {
      type: 'root',
      children: children.length > 0 ? children : [createParagraphNode('')],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  }
}

/**
 * Converts WordPress / Elementor rendered HTML into a clean Payload Lexical document,
 * filtering out Elementor gallery widgets (handled natively by our FilterableGallery component).
 */
export function htmlToLexical(rawHtml: string): LexicalRootDocument {
  if (!rawHtml || !rawHtml.trim()) {
    return plainTextParagraphsToLexical([''])
  }

  // Remove scripts, styles, comments, and Elementor gallery containers
  const html = rawHtml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(
      /<div[^>]*class=["'][^"']*elementor-widget-(?:gallery|image-gallery|media-carousel)[^"']*["'][^>]*>[\s\S]*?<\/div>\s*<\/div>/gi,
      '',
    )
    .replace(/<figure[^>]*class=["'][^"']*gallery-item[^"']*["'][^>]*>[\s\S]*?<\/figure>/gi, '')

  const blockRegex = /<(h[1-6]|p|ul|ol|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi
  const blocks: BlockLexicalNode[] = []
  let match: RegExpExecArray | null

  while ((match = blockRegex.exec(html)) !== null) {
    const tag = match[1].toLowerCase()
    const inner = match[2] || ''

    if (tag.startsWith('h')) {
      const text = stripHtmlToPlainText(inner)
      // Skip duplicate "Project Galleries" heading since our gallery component renders its own header
      if (!text || /^project galleries$/i.test(text)) continue
      const normalizedTag = (
        tag === 'h1' ? 'h2' : tag === 'h5' || tag === 'h6' ? 'h4' : tag
      ) as 'h1' | 'h2' | 'h3' | 'h4'
      const inlineChildren = parseInlineHtml(inner)
      if (inlineChildren.length > 0) {
        blocks.push({
          type: 'heading',
          tag: normalizedTag,
          children: inlineChildren,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        })
      }
      continue
    }

    if (tag === 'ul' || tag === 'ol') {
      const liRegex = /<li\b[^>]*>([\s\S]*?)<\/li>/gi
      const items: LexicalListItemNode[] = []
      let liMatch: RegExpExecArray | null
      let idx = 1
      while ((liMatch = liRegex.exec(inner)) !== null) {
        const liChildren = parseInlineHtml(liMatch[1] || '')
        const plain = stripHtmlToPlainText(liMatch[1] || '')
        if (plain && liChildren.length > 0) {
          items.push({
            type: 'listitem',
            value: idx++,
            children: liChildren,
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          })
        }
      }
      if (items.length > 0) {
        blocks.push({
          type: 'list',
          listType: tag === 'ol' ? 'number' : 'bullet',
          start: 1,
          tag,
          children: items,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        })
      }
      continue
    }

    if (tag === 'blockquote') {
      const inlineChildren = parseInlineHtml(inner)
      const plain = stripHtmlToPlainText(inner)
      if (plain && inlineChildren.length > 0) {
        blocks.push({
          type: 'quote',
          children: inlineChildren,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        })
      }
      continue
    }

    // Paragraph
    const plain = stripHtmlToPlainText(inner)
    if (!plain) continue
    const inlineChildren = parseInlineHtml(inner)
    if (inlineChildren.length > 0) {
      blocks.push({
        type: 'paragraph',
        children: inlineChildren,
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        version: 1,
      })
    }
  }

  if (blocks.length === 0) {
    const fallbackParagraphs = stripHtmlToPlainText(html)
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean)
    return plainTextParagraphsToLexical(fallbackParagraphs.length ? fallbackParagraphs : [''])
  }

  return {
    root: {
      type: 'root',
      children: blocks,
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  }
}
