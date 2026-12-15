import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from '../lib/i18n.ts'
import { labelClass, errorClass, quietButton } from './ui.ts'

/** Native modal dialog: focus trap, Escape and backdrop handled by the browser. Content renders only while open. */
export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { m } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className={`m-auto ${wide ? 'w-[min(760px,calc(100vw-20px))]' : 'w-[min(480px,calc(100vw-20px))]'} max-h-[calc(100svh-20px)] rounded-md bg-sheet p-0 text-ink shadow-2xl`}
    >
      <div className="grid gap-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="-m-1 grid size-9 place-items-center rounded-full hover:bg-paper" aria-label={m.form.close}>
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}


/** Label + control + error, wired for screen readers. */
export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className={labelClass}>
      <label htmlFor={id}>
        {label}
        {hint && <span className="font-normal text-muted"> ({hint})</span>}
      </label>
      {children}
      {error && (
        <span id={`${id}-error`} className={errorClass}>
          {error}
        </span>
      )}
    </div>
  )
}


/** Inline delete confirmation shared by the dialogs. */
export function ConfirmDelete({ text, busy, onConfirm, onCancel }: { text: string; busy: boolean; onConfirm: () => void; onCancel: () => void }) {
  const { m } = useI18n()
  return (
    <div className="grid gap-3 rounded-md bg-expense/8 p-4">
      <p className="font-semibold text-expense">{text}</p>
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={onConfirm} className="inline-flex h-10 items-center rounded-full bg-expense px-4 font-semibold text-white">
          {m.form.confirm}
        </button>
        <button type="button" onClick={onCancel} className={quietButton}>
          {m.form.cancel}
        </button>
      </div>
    </div>
  )
}
