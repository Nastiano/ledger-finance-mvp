import { ChevronLeft, ChevronRight, Download, Lock, Plus, RotateCcw, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Budgets } from './components/Budgets.tsx'
import { CategoryBars, MonthlyChart } from './components/Charts.tsx'
import { Entries } from './components/Entries.tsx'
import { EntryDialog } from './components/EntryDialog.tsx'
import { FrameBar } from './components/FrameBar.tsx'
import { primaryButton } from './components/ui.ts'
import { useLedger } from './hooks/useLedger.ts'
import { clp, monthName, useI18n } from './lib/i18n.ts'
import { addMonths, dayString, inRange, presetRange, signed, toCsv, totals, type Preset, type Range } from './lib/ledger.ts'
import type { LedgerStore } from './lib/store.ts'
import { CATEGORIES, type Category, type Transaction } from './lib/types.ts'

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  URL.revokeObjectURL(url)
}

export function App({ store }: { store: LedgerStore }) {
  const { m } = useI18n()
  const ledger = useLedger(store)
  const [month, setMonth] = useState(() => dayString(new Date()).slice(0, 7))
  const [preset, setPreset] = useState<Preset>('month')
  const [custom, setCustom] = useState<Range>(() => presetRange('month', dayString(new Date()).slice(0, 7)))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | 'any'>('any')
  const [editing, setEditing] = useState<{ entry: Transaction | null; key: number } | null>(null)
  const [message, setMessage] = useState('')
  // Status messages stay readable for a few seconds, then clear (the live region already announced them).
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 4000)
    return () => window.clearTimeout(timer)
  }, [message])
  const fail = (error: Error) => setMessage(m.messages.error + error.message)

  const range: Range = preset === 'custom' ? custom : presetRange(preset, month)
  const all = ledger.transactions
  const period = all.filter((t) => inRange(t, range))
  const q = query.trim().toLowerCase()
  const shown = period.filter((t) => (category === 'any' || t.category === category) && (!q || t.description.toLowerCase().includes(q)))
  const filtered = category !== 'any' || q !== ''
  const opening = filtered ? null : all.filter((t) => t.date < range.from).reduce((s, t) => s + signed(t), 0)
  const sum = totals(period)
  const balance = all.filter((t) => t.date <= range.to).reduce((s, t) => s + signed(t), 0)
  const periodLabel = preset === 'month' ? monthName(m.locale, month) : `${range.from} – ${range.to}`

  return (
    <>
      <FrameBar />
      <main className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-8 pb-16 sm:px-6">
        <header className="grid gap-2 border-b-2 border-ink pb-5">
          <h1 className="font-display text-5xl font-semibold tracking-tight sm:text-6xl">{m.title}</h1>
          <p className="max-w-2xl text-muted">{m.tagline}</p>
          <p className="inline-flex items-start gap-2 text-sm">
            <Lock className="mt-0.5 size-4 shrink-0 text-income" aria-hidden />
            <span>
              {m.privacy} <span className="text-muted">{m.fictional}</span>
            </span>
          </p>
        </header>

        <section aria-label={m.period.label} className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => (setMonth(addMonths(month, -1)), setPreset(preset === 'custom' ? 'month' : preset))} className="grid size-10 place-items-center rounded-md hover:bg-sheet" aria-label={m.period.previous}>
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <p className="min-w-44 text-center font-display text-2xl font-semibold first-letter:uppercase" aria-live="polite">
              {preset === 'custom' ? m.period.presets.custom : monthName(m.locale, month)}
            </p>
            <button type="button" onClick={() => (setMonth(addMonths(month, 1)), setPreset(preset === 'custom' ? 'month' : preset))} className="grid size-10 place-items-center rounded-md hover:bg-sheet" aria-label={m.period.next}>
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
          <fieldset className="flex min-w-0 flex-wrap overflow-hidden rounded-md border border-rule bg-sheet">
            <legend className="sr-only">{m.period.label}</legend>
            {(['month', 'quarter', 'year', 'custom'] as Preset[]).map((p) => (
              <label key={p} className={`relative cursor-pointer px-3 py-2 text-sm font-semibold has-[:focus-visible]:outline-2 ${preset === p ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
                <input
                  type="radio"
                  name="preset"
                  className="sr-only"
                  checked={preset === p}
                  onChange={() => {
                    if (p === 'custom') setCustom(range)
                    setPreset(p)
                  }}
                />
                {m.period.presets[p]}
              </label>
            ))}
          </fieldset>
          {preset === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {(['from', 'to'] as const).map((key) => (
                <label key={key} className="inline-flex items-center gap-1.5 font-semibold">
                  {m.period[key]}
                  <input type="date" className="num h-10 rounded-md border border-rule bg-sheet px-2 font-normal" value={custom[key]} onChange={(e) => e.target.value && setCustom({ ...custom, [key]: e.target.value })} />
                </label>
              ))}
            </div>
          )}
        </section>

        {ledger.loading ? (
          <output className="py-16 text-center text-muted">{m.messages.loading}</output>
        ) : ledger.error ? (
          <div role="alert" className="grid justify-items-center gap-3 rounded-md border border-rule bg-sheet p-10 text-center">
            <p className="font-bold">{m.messages.loadError}</p>
            <p className="text-sm text-muted">{ledger.error.message}</p>
            <button type="button" onClick={() => ledger.retry()} className={primaryButton}>
              {m.messages.retry}
            </button>
          </div>
        ) : (
          <>
            <dl className="num grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-6 gap-y-4 rounded-md border border-rule bg-sheet p-4 lg:grid-cols-[repeat(4,minmax(0,1fr))]">
              <div>
                <dt className="text-sm text-muted">{m.summary.net}</dt>
                <dd className={`font-display text-2xl font-semibold sm:text-4xl ${sum.net < 0 ? 'text-expense' : 'text-income'}`}>{clp(m.locale, sum.net)}</dd>
                <dd className="text-sm text-muted">{m.summary.count(period.length)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{m.summary.income}</dt>
                <dd className="font-display text-xl font-semibold text-income sm:text-3xl">{clp(m.locale, sum.income)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{m.summary.expense}</dt>
                <dd className="font-display text-xl font-semibold text-expense sm:text-3xl">{clp(m.locale, sum.expense)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">{m.summary.balance}</dt>
                <dd className="font-display text-xl font-semibold sm:text-3xl">{clp(m.locale, balance)}</dd>
              </div>
            </dl>

            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <MonthlyChart transactions={all} month={preset === 'custom' ? range.to.slice(0, 7) : month} />
              <Budgets
                transactions={all}
                budgets={ledger.budgets}
                month={preset === 'custom' ? range.to.slice(0, 7) : month}
                busy={ledger.setBudgets.isPending}
                onSave={(next, done) => ledger.setBudgets.mutate(next, { onSuccess: () => (done(), setMessage(m.messages.budgets)), onError: fail })}
              />
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <section aria-labelledby="entries-title" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 id="entries-title" className="font-display text-2xl font-semibold">
                    {m.list.title} <span className="font-sans text-base font-normal text-muted first-letter:uppercase">· {periodLabel}</span>
                  </h2>
                  <button type="button" onClick={() => setEditing({ entry: null, key: Date.now() })} className={primaryButton}>
                    <Plus className="size-4" aria-hidden /> {m.list.add}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="relative min-w-48 flex-1">
                    <span className="sr-only">{m.list.search}</span>
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={m.list.placeholder} className="h-10 w-full rounded-md border border-rule bg-sheet pr-3 pl-9" />
                  </label>
                  <label className="sr-only" htmlFor="category-filter">
                    {m.list.category}
                  </label>
                  <select id="category-filter" value={category} onChange={(e) => setCategory(e.target.value as Category | 'any')} className="h-10 rounded-md border border-rule bg-sheet px-2">
                    <option value="any">{m.list.all}</option>
                    {[...CATEGORIES.income, ...CATEGORIES.expense].map((c) => (
                      <option key={c} value={c}>
                        {m.categories[c]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => (download(`ledger-${range.from}-${range.to}.csv`, toCsv(shown, (c) => m.categories[c], m.list.csvHeaders)), setMessage(m.messages.exported))}
                    className="inline-flex h-10 items-center gap-1.5 rounded-md border border-rule bg-sheet px-3 font-semibold"
                  >
                    <Download className="size-4" aria-hidden /> {m.list.export}
                  </button>
                  <button
                    type="button"
                    onClick={() => ledger.reset.mutate(undefined, { onSuccess: () => setMessage(m.messages.reset), onError: fail })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 font-semibold text-muted hover:bg-sheet hover:text-ink"
                  >
                    <RotateCcw className="size-4" aria-hidden /> {m.list.reset}
                  </button>
                </div>
                <Entries entries={shown} opening={opening} onEdit={(entry) => setEditing({ entry, key: Date.now() })} />
              </section>
              <CategoryBars transactions={period} />
            </div>
          </>
        )}

        <output className="sr-only" aria-live="polite">
          {message}
        </output>
        {message && (
          <p aria-hidden className="fixed bottom-5 left-1/2 z-10 max-w-[90vw] -translate-x-1/2 rounded-md bg-ink px-5 py-2.5 font-semibold text-white shadow-xl">
            {message}
          </p>
        )}
      </main>

      {editing && (
        <EntryDialog
          key={editing.key}
          entry={editing.entry}
          busy={ledger.save.isPending || ledger.remove.isPending}
          onClose={() => setEditing(null)}
          onSave={(input) => ledger.save.mutate({ input, id: editing.entry?.id }, { onSuccess: () => (setEditing(null), setMessage(m.messages.saved)), onError: fail })}
          onDelete={(entry) => ledger.remove.mutate(entry.id, { onSuccess: () => (setEditing(null), setMessage(m.messages.deleted)), onError: fail })}
        />
      )}
    </>
  )
}
