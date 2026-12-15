import { useId, useState, type FormEvent } from 'react'
import { clp, monthName, useI18n } from '../lib/i18n.ts'
import { budgetStatus } from '../lib/ledger.ts'
import { CATEGORIES, type Budgets as BudgetMap, type Transaction } from '../lib/types.ts'
import { Modal } from './Modal.tsx'
import { fieldClass, primaryButton, quietButton } from './ui.ts'

interface Props {
  transactions: readonly Transaction[]
  budgets: BudgetMap
  month: string
  busy: boolean
  onSave: (budgets: BudgetMap, done: () => void) => void
}

/** Monthly budget per category: a bar with a gold limit rule; over-budget turns red and says so in words. */
export function Budgets({ transactions, budgets, month, busy, onSave }: Props) {
  const { m } = useI18n()
  const [editing, setEditing] = useState(false)
  const rows = budgetStatus(transactions, budgets, month)
  return (
    <section aria-labelledby="budget-title" className="grid content-start gap-3 rounded-md border border-rule bg-sheet p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="budget-title" className="font-display text-xl font-semibold">
          {m.budgets.title}
        </h2>
        <button type="button" onClick={() => setEditing(true)} className="text-sm font-semibold text-income underline underline-offset-4">
          {m.budgets.edit}
        </button>
      </div>
      <p className="-mt-2 text-sm text-muted first-letter:uppercase">{m.budgets.monthOf(monthName(m.locale, month))}</p>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">{m.budgets.none}</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r.category} className="grid gap-1" data-testid="budget">
              <p className="flex justify-between gap-2 text-sm">
                <span className="font-semibold">{m.categories[r.category]}</span>
                <span className={`num ${r.over ? 'font-semibold text-expense' : 'text-muted'}`}>
                  {r.over ? m.budgets.over(clp(m.locale, r.used - r.limit)) : m.budgets.left(clp(m.locale, r.limit - r.used))}
                </span>
              </p>
              <div className="relative h-2.5 rounded-sm bg-rule/70" aria-hidden>
                <div className={`h-full rounded-sm ${r.over ? 'bg-expense' : 'bg-income-mark'}`} style={{ width: `${Math.min(r.ratio / 1.25, 1) * 100}%` }} />
                <div className="absolute -top-1 -bottom-1 w-0.5 bg-gold" style={{ left: '80%' }} />
              </div>
              <p className="num text-xs text-muted">{m.budgets.of(clp(m.locale, r.used), clp(m.locale, r.limit))}</p>
            </li>
          ))}
        </ul>
      )}
      {editing && <BudgetDialog budgets={budgets} busy={busy} onClose={() => setEditing(false)} onSave={(next) => onSave(next, () => setEditing(false))} />}
    </section>
  )
}

function BudgetDialog({ budgets, busy, onClose, onSave }: { budgets: BudgetMap; busy: boolean; onClose: () => void; onSave: (b: BudgetMap) => void }) {
  const { m } = useI18n()
  const id = useId()
  const [values, setValues] = useState<Record<string, string>>(Object.fromEntries(CATEGORIES.expense.map((c) => [c, budgets[c] ? String(budgets[c]) : ''])))
  const invalid = CATEGORIES.expense.filter((c) => values[c] !== '' && !(Number.isInteger(Number(values[c])) && Number(values[c]) > 0))
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (invalid.length) return document.getElementById(`${id}-${invalid[0]}`)?.focus()
    onSave(Object.fromEntries(CATEGORIES.expense.filter((c) => values[c] !== '').map((c) => [c, Number(values[c])])))
  }
  return (
    <Modal title={m.budgets.edit} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-3">
        <p className="text-sm text-muted">
          {m.budgets.limit}. {m.budgets.hint}
        </p>
        {CATEGORIES.expense.map((c) => (
          <div key={c} className="grid grid-cols-[1fr_9rem] items-center gap-3">
            <label htmlFor={`${id}-${c}`} className="font-semibold">
              {m.categories[c]}
            </label>
            <input
              id={`${id}-${c}`}
              type="number"
              min={1}
              step={1000}
              inputMode="numeric"
              className={`${fieldClass} num`}
              aria-invalid={invalid.includes(c) ? true : undefined}
              value={values[c]}
              onChange={(e) => setValues({ ...values, [c]: e.target.value })}
            />
          </div>
        ))}
        {invalid.length > 0 && <p className="text-sm font-medium text-expense">{m.form.errors.amount}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={quietButton}>
            {m.form.cancel}
          </button>
          <button type="submit" disabled={busy} className={primaryButton}>
            {m.budgets.save}
          </button>
        </div>
      </form>
    </Modal>
  )
}
