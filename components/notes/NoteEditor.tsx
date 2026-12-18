'use client'

import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useState } from 'react'
import { LuBold, LuHeading2, LuItalic, LuLink2, LuList, LuListOrdered, LuQuote, LuStrikethrough, LuUnderline } from 'react-icons/lu'
import { noteBodyClass, noteLink } from './NoteBody'

const extensions = [StarterKit.configure({
  heading: { levels: [2, 3] },
  code: false,
  codeBlock: false,
  horizontalRule: false,
  link: {
    defaultProtocol: 'https',
    openOnClick: false,
    enableClickSelection: true,
    isAllowedUri: (url) => noteLink(url) !== null,
  },
})]

export type NoteDraft = { html: string; text: string }

export function NoteEditor({ initialHtml, onChange }: { initialHtml?: string; onChange: (draft: NoteDraft) => void }) {
  const [linkValue, setLinkValue] = useState<string | null>(null)
  const [linkError, setLinkError] = useState(false)
  const editor = useEditor({
    extensions,
    content: initialHtml,
    immediatelyRender: false,
    editorProps: {
      attributes: { role: 'textbox', 'aria-label': 'Note body', 'aria-multiline': 'true', class: `${noteBodyClass} min-h-24 px-3 py-2 outline-none [overflow-wrap:anywhere]` },
    },
    onUpdate: ({ editor }) => onChange({ html: editor.isEmpty ? '' : editor.getHTML(), text: editor.getText() }),
  })
  const active = useEditorState({ editor, selector: ({ editor }) => ({
    bold: editor?.isActive('bold'), italic: editor?.isActive('italic'), underline: editor?.isActive('underline'),
    strike: editor?.isActive('strike'), heading: editor?.isActive('heading', { level: 2 }),
    bullet: editor?.isActive('bulletList'), ordered: editor?.isActive('orderedList'), quote: editor?.isActive('blockquote'),
    link: editor?.isActive('link'),
  }) })

  if (!editor) return <div className="min-h-32 rounded-xl border border-line" />

  const actions = [
    { label: 'Bold', icon: LuBold, active: active?.bold, run: () => editor.chain().focus().toggleBold().run() },
    { label: 'Italic', icon: LuItalic, active: active?.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { label: 'Underline', icon: LuUnderline, active: active?.underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { label: 'Strikethrough', icon: LuStrikethrough, active: active?.strike, run: () => editor.chain().focus().toggleStrike().run() },
    { label: 'Heading', icon: LuHeading2, active: active?.heading, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: 'Bulleted list', icon: LuList, active: active?.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { label: 'Numbered list', icon: LuListOrdered, active: active?.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: 'Quote', icon: LuQuote, active: active?.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { label: 'Link', icon: LuLink2, active: active?.link, run: () => {
      setLinkError(false)
      setLinkValue(editor.getAttributes('link').href ?? '')
    } },
  ]

  const applyLink = () => {
    const href = noteLink(linkValue ?? '')
    if (!href) {
      setLinkError(true)
      return
    }
    const { empty } = editor.state.selection
    if (empty && !editor.isActive('link')) {
      editor.chain().focus().insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
    setLinkValue(null)
  }

  return (
    <div className="rounded-xl border border-line focus-within:border-ink-500">
      <div role="group" aria-label="Note formatting" className="flex flex-wrap gap-0.5 border-b border-line px-1.5 py-1">
        {actions.map(({ label, icon: Icon, active, run }) => (
          <button key={label} type="button" aria-label={label} title={label} aria-pressed={!!active}
            onMouseDown={(event) => event.preventDefault()} onClick={run}
            className="grid size-8 place-items-center rounded-md text-ink-700 hover:bg-ink-900/10 aria-pressed:bg-ink-900/10 aria-pressed:text-ink-900">
            <Icon className="size-4" />
          </button>
        ))}
      </div>
      {linkValue !== null && (
        <form className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 text-sm" onSubmit={(event) => { event.preventDefault(); applyLink() }}>
          <input aria-label="Link URL" placeholder="https://example.com" value={linkValue} autoFocus
            onChange={(event) => { setLinkValue(event.target.value); setLinkError(false) }}
            onKeyDown={(event) => { if (event.key === 'Escape') { setLinkValue(null); editor.commands.focus() } }}
            className="min-w-32 flex-1 rounded-md border border-line px-2 py-1" />
          <button type="submit" className="font-medium text-ink-900">Apply</button>
          {active?.link && <button type="button" onClick={() => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); setLinkValue(null) }}>Remove</button>}
          <button type="button" onClick={() => { setLinkValue(null); editor.commands.focus() }}>Cancel</button>
          {linkError && <p role="alert" className="w-full text-xs text-red-600">Enter a valid HTTP or HTTPS link.</p>}
        </form>
      )}
      <div className="relative">
        {!editor.getText().trim() && <span aria-hidden className="pointer-events-none absolute left-3 top-2 text-sm text-ink-500">Jot something down…</span>}
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
