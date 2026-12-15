import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { clp, monthName, useI18n } from '../lib/i18n.ts'
import { monthlySeries, spendingByCategory } from '../lib/ledger.ts'
import { useReducedMotion } from '../lib/motion.ts'
import type { Transaction } from '../lib/types.ts'

const INCOME = 'var(--color-income-mark)'
const EXPENSE = 'var(--color-expense)'

function Legend() {
  const { m } = useI18n()
  return (
    <p className="flex gap-4 text-sm">
      {(
        [
          ['income', INCOME],
          ['expense', EXPENSE],
        ] as const
      ).map(([kind, color]) => (
        <span key={kind} className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: color }} aria-hidden />
          {m.kinds[kind]}
        </span>
      ))}
    </p>
  )
}

/** Income vs expenses per month; two series, one axis, with a table view. */
export function MonthlyChart({ transactions, month }: { transactions: readonly Transaction[]; month: string }) {
  const reduced = useReducedMotion()
  const { m } = useI18n()
  const data = monthlySeries(transactions, month, 6).map((row) => ({ ...row, label: monthName(m.locale, row.month, 'short') }))
  const compact = (v: number) => new Intl.NumberFormat(m.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(v)
  return (
    <section aria-labelledby="monthly-title" className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-md border border-rule bg-sheet p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="monthly-title" className="font-display text-xl font-semibold">
          {m.charts.monthly}
        </h2>
        <Legend />
      </div>
      <div className="h-56 min-w-0" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart accessibilityLayer={false} data={data} barGap={2} barCategoryGap="28%" margin={{ top: 4, right: 4, bottom: 0, left: -8 }}>
            <CartesianGrid vertical={false} stroke="var(--color-rule)" />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: 'var(--color-rule)' }} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
            <YAxis tickFormatter={compact} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} width={48} />
            <Tooltip
              cursor={{ fill: 'rgb(31 42 36 / 0.05)' }}
              formatter={(value, name) => [clp(m.locale, Number(value)), name === 'income' ? m.kinds.income : m.kinds.expense]}
              labelFormatter={(_, payload) => (payload?.[0] ? monthName(m.locale, payload[0].payload.month) : '')}
              contentStyle={{ borderRadius: 6, border: '1px solid var(--color-rule)', background: 'var(--color-sheet)', fontSize: 13 }}
            />
            <Bar dataKey="income" fill={INCOME} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={!reduced} />
            <Bar dataKey="expense" fill={EXPENSE} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={!reduced} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-muted">{m.charts.table}</summary>
        <table className="num mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-rule text-muted">
              <th className="py-1 font-medium">{m.charts.month}</th>
              <th className="py-1 text-right font-medium">{m.kinds.income}</th>
              <th className="py-1 text-right font-medium">{m.kinds.expense}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.month} className="border-b border-rule/60">
                <td className="py-1">{monthName(m.locale, row.month)}</td>
                <td className="py-1 text-right">{clp(m.locale, row.income)}</td>
                <td className="py-1 text-right">{clp(m.locale, row.expense)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

/** Spending per category in the selected period: one series, values written on each row. */
export function CategoryBars({ transactions }: { transactions: readonly Transaction[] }) {
  const { m } = useI18n()
  const rows = spendingByCategory(transactions)
  const total = rows.reduce((s, r) => s + r.amount, 0)
  const max = rows[0]?.amount ?? 1
  return (
    <section aria-labelledby="cat-title" className="grid content-start gap-3 rounded-md border border-rule bg-sheet p-4">
      <h2 id="cat-title" className="font-display text-xl font-semibold">
        {m.charts.byCategory}
      </h2>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">{m.charts.noSpending}</p>
      ) : (
        <ul className="grid gap-2.5">
          {rows.map((r) => (
            <li key={r.category} className="grid gap-1">
              <p className="flex justify-between gap-2 text-sm">
                <span>{m.categories[r.category]}</span>
                <span className="num font-semibold">
                  {clp(m.locale, r.amount)} <span className="font-normal text-muted">· {Math.round((r.amount / total) * 100)}%</span>
                </span>
              </p>
              <div className="h-2 rounded-sm bg-rule/70" aria-hidden>
                <div className="h-full rounded-sm bg-expense" style={{ width: `${(r.amount / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
