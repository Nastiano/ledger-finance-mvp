import { useId, useState, type FormEvent } from 'react'
import { useI18n } from '../lib/i18n.ts'
import { dayString, validateTransaction } from '../lib/ledger.ts'
import { CATEGORIES, kindOf, type Kind, type Transaction, type TransactionInput } from '../lib/types.ts'
import { ConfirmDelete, Field, Modal } from './Modal.tsx'
import { describedBy, fieldClass, primaryButton, quietButton } from './ui.ts'

interface Props {
  entry: Transaction | null
  busy: boolean
  onClose: () => void
  onSave: (input: TransactionInput) => void
  onDelete: (entry: Transaction) => void
}

export function EntryDialog({ entry, busy, onClose, onSave, onDelete }: Props) {
  const { m } = useI18n()
  const id = useId()
  const [values, setValues] = useState<TransactionInput>(() => entry ?? { date: dayString(new Date()), description: '', amount: Number.NaN, category: 'food' })
  const [attempted, setAttempted] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const kind = kindOf(values.category)
  const errors = attempted ? validateTransaction(values) : {}
  const error = (key: keyof TransactionInput) => (errors[key] ? m.form.errors[errors[key]!] : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setAttempted(true)
    const found = validateTransaction(values)
    const first = (['date', 'description', 'amount'] as const).find((k) => found[k])
    if (first) return document.getElementById(`${id}-${first}`)?.focus()
    onSave({ ...values, description: values.description.trim() })
  }

  return (
    <Modal title={entry ? m.form.editEntry : m.form.newEntry} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-4">
        <fieldset className="grid grid-cols-2 overflow-hidden rounded-md border border-rule">
          <legend className="sr-only">{m.form.kind}</legend>
          {(['expense', 'income'] as Kind[]).map((k) => (
            <label
              key={k}
              className={`relative cursor-pointer py-2.5 text-center font-semibold has-[:focus-visible]:outline-2 ${
                kind === k ? (k === 'income' ? 'bg-income text-white' : 'bg-expense text-white') : 'bg-sheet text-muted'
              }`}
            >
              <input type="radio" name={`${id}-kind`} className="sr-only" checked={kind === k} onChange={() => setValues({ ...values, category: CATEGORIES[k][0] })} />
              {m.kinds[k]}
            </label>
          ))}
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`${id}-date`} label={m.form.date} error={error('date')}>
            <input {...describedBy(`${id}-date`, error('date'))} type="date" className={fieldClass} value={values.date} onChange={(e) => setValues({ ...values, date: e.target.value })} />
          </Field>
          <Field id={`${id}-amount`} label={m.form.amount} error={error('amount')}>
            <input
              {...describedBy(`${id}-amount`, error('amount'))}
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              className={`${fieldClass} num`}
              value={Number.isNaN(values.amount) ? '' : values.amount}
              onChange={(e) => setValues({ ...values, amount: e.target.valueAsNumber })}
            />
          </Field>
        </div>
        <Field id={`${id}-description`} label={m.form.description} error={error('description')}>
          <input
            {...describedBy(`${id}-description`, error('description'))}
            className={fieldClass}
            maxLength={80}
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
          />
        </Field>
        <Field id={`${id}-category`} label={m.form.category}>
          <select id={`${id}-category`} className={fieldClass} value={values.category} onChange={(e) => setValues({ ...values, category: e.target.value as TransactionInput['category'] })}>
            {CATEGORIES[kind].map((c) => (
              <option key={c} value={c}>
                {m.categories[c]}
              </option>
            ))}
          </select>
        </Field>
        {confirming && entry ? (
          <ConfirmDelete text={m.form.confirmDelete} busy={busy} onConfirm={() => onDelete(entry)} onCancel={() => setConfirming(false)} />
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {entry && (
              <button type="button" onClick={() => setConfirming(true)} className="px-2 font-semibold text-expense underline underline-offset-4">
                {m.form.delete}
              </button>
            )}
            <button type="button" onClick={onClose} className={`${quietButton} ml-auto`}>
              {m.form.cancel}
            </button>
            <button type="submit" disabled={busy} className={primaryButton}>
              {m.form.save}
            </button>
          </div>
        )}
      </form>
    </Modal>
  )
}
