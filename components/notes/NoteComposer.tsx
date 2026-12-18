'use client'

import { Button } from '@heroui/react'
import { useState } from 'react'
import { NoteEditor, type NoteDraft } from './NoteEditor'
import { LuPlus } from 'react-icons/lu'

type NoteComposerProps = {
  onCreate: (payload: { title?: string; richContent: string }) => Promise<void>
}

const NoteComposer = ({ onCreate }: NoteComposerProps) => {
  const [title, setTitle] = useState('')
  const [draft, setDraft] = useState<NoteDraft>({ html: '', text: '' })
  const [editorKey, setEditorKey] = useState(0)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const canSave = title.trim().length > 0 || draft.text.trim().length > 0

  const handleCreate = async () => {
    if (!canSave || isSaving) return
    setError('')
    setIsSaving(true)
    try {
      await onCreate({ title: title.trim() || undefined, richContent: draft.html })
      setTitle('')
      setDraft({ html: '', text: '' })
      setEditorKey((key) => key + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your note.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-surface border border-line rounded-2xl p-4 shadow-[0_2px_20px_rgba(15,28,46,0.04)] flex flex-col gap-3">
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Title (optional)"
        maxLength={200}
        className="bg-transparent text-sm font-medium text-[var(--ink-900)] placeholder:text-[var(--ink-500)] outline-none"
      />
      <NoteEditor key={editorKey} onChange={setDraft} />
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      <div className="flex justify-end">
        <Button
          onPress={handleCreate}
          isDisabled={!canSave}
          isPending={isSaving}
          className="bg-[var(--ink-900)] text-[var(--brand-50)] rounded-full font-medium h-9 px-5 text-sm hover:bg-[var(--ink-800)] flex items-center gap-2"
        >
          <LuPlus className="w-4 h-4" />
          Add note
        </Button>
      </div>
    </div>
  )
}

export default NoteComposer
