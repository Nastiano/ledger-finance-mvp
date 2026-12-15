import { Pencil } from 'lucide-react'
import { clp, useI18n } from '../lib/i18n.ts'
import { signed } from '../lib/ledger.ts'
import { kindOf, type Transaction } from '../lib/types.ts'

interface Props {
  /** Entries to show, oldest first. */
  entries: readonly Transaction[]
  /** Balance before the first shown entry, so each row shows the running balance; null hides the column (filtered lists). */
  opening: number | null
  onEdit: (entry: Transaction) => void
}

/** The account-book page: date, description, category, money in or out, running balance. */
export function Entries({ entries, opening, onEdit }: Props) {
  const { m } = useI18n()
  const date = new Intl.DateTimeFormat(m.locale, { day: '2-digit', month: 'short' })
  const rows = entries.reduce<Array<{ t: Transaction; balance: number }>>((acc, t) => [...acc, { t, balance: (acc.at(-1)?.balance ?? opening ?? 0) + signed(t) }], [])
  if (rows.length === 0) return <p className="rounded-md border border-dashed border-rule p-10 text-center text-muted">{m.list.empty}</p>
  return (
    <div className="relative overflow-x-auto rounded-md border border-rule bg-sheet">
      <table className="num w-full min-w-[40rem] text-left text-[15px]">
        <caption className="sr-only">{m.list.title}</caption>
        <thead>
          <tr className="border-b-2 border-ink/80 text-sm">
            <th scope="col" className="w-20 px-3 py-2 font-semibold">{m.list.date}</th>
            <th scope="col" className="px-3 py-2 font-semibold">{m.list.description}</th>
            <th scope="col" className="w-32 px-3 py-2 text-right font-semibold text-income">{m.kinds.income}</th>
            <th scope="col" className="w-32 px-3 py-2 text-right font-semibold text-expense">{m.kinds.expense}</th>
            {opening !== null && <th scope="col" className="w-36 border-l-2 border-double border-rule px-3 py-2 text-right font-semibold">{m.list.balance}</th>}
            <th scope="col" className="w-12 px-2 py-2"><span className="sr-only">{m.list.actions}</span></th>
          </tr>
        </thead>
        <tbody className="ruled">
          {[...rows].reverse().map(({ t, balance: after }) => {
            const income = kindOf(t.category) === 'income'
            return (
              <tr key={t.id} className="h-11 border-b border-rule" data-testid="entry">
                <td className="px-3 whitespace-nowrap text-muted">{date.format(new Date(`${t.date}T12:00:00`))}</td>
                <td className="px-3">
                  <span className="font-medium">{t.description}</span> <span className="text-sm text-muted">· {m.categories[t.category]}</span>
                </td>
                <td className="px-3 text-right whitespace-nowrap text-income">{income ? clp(m.locale, t.amount) : ''}</td>
                <td className="px-3 text-right whitespace-nowrap text-expense">{income ? '' : clp(m.locale, t.amount)}</td>
                {opening !== null && <td className={`border-l-2 border-double border-rule px-3 text-right font-semibold whitespace-nowrap ${after < 0 ? 'text-expense' : ''}`}>{clp(m.locale, after)}</td>}
                <td className="px-2">
                  <button type="button" onClick={() => onEdit(t)} className="grid size-8 place-items-center rounded-md text-muted hover:bg-paper hover:text-ink" aria-label={m.list.edit(t.description)}>
                    <Pencil className="size-4" aria-hidden />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
