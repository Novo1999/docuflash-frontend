'use client'

import { find } from 'linkifyjs'

export const noteBodyClass = 'text-sm text-ink-700 break-words [&_a]:text-ink-900 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:text-base [&_h3]:font-semibold [&_ol]:list-decimal [&_ul]:list-disc [&_ol]:pl-6 [&_ul]:pl-6 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-3 [&_p+p]:mt-2'

export function noteLink(value: string): string | null {
  const link = value.trim()
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(link) ? link : `https://${link}`)
    return /^https?:$/i.test(url.protocol) && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function plainNoteHtml(content: string) {
  return content.split(/\r?\n/).map((line) => {
    let html = ''
    let cursor = 0
    for (const link of find(line, 'url', { defaultProtocol: 'https' })) {
      const href = noteLink(link.href)
      if (!href) continue
      html += `${escapeHtml(line.slice(cursor, link.start))}<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.value)}</a>`
      cursor = link.end
    }
    return `<p>${html}${escapeHtml(line.slice(cursor))}</p>`
  }).join('')
}

export function NoteBody({ content, richContent }: { content: string; richContent?: string | null }) {
  // Rich markup comes from the API's note sanitizer. Legacy text is escaped above.
  return <div className={`${noteBodyClass} mt-1 [overflow-wrap:anywhere] whitespace-pre-wrap`} dangerouslySetInnerHTML={{ __html: richContent ?? plainNoteHtml(content) }} />
}
