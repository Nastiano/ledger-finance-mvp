import { CATEGORIES, kindOf, type Budgets, type Category, type ExpenseCategory, type Transaction, type TransactionInput } from './types.ts'

export const dayString = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const monthOf = (date: string) => date.slice(0, 7)

export function addMonths(month: string, n: number) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
export function monthBounds(month: string) {
  const [y, m] = month.split('-').map(Number)
  return { from: `${month}-01`, to: dayString(new Date(y, m, 0)) }
}

export type Preset = 'month' | 'quarter' | 'year' | 'custom'
export interface Range {
  from: string
  to: string
}

/** Date range for a preset, relative to `month` (the selected month). */
export function presetRange(preset: Exclude<Preset, 'custom'>, month: string): Range {
  if (preset === 'month') return monthBounds(month)
  if (preset === 'quarter') return { from: monthBounds(addMonths(month, -2)).from, to: monthBounds(month).to }
  return { from: `${month.slice(0, 4)}-01-01`, to: `${month.slice(0, 4)}-12-31` }
}

export const inRange = (t: Transaction, range: Range) => t.date >= range.from && t.date <= range.to

export const signed = (t: Transaction) => (kindOf(t.category) === 'income' ? t.amount : -t.amount)

export function totals(transactions: readonly Transaction[]) {
  let income = 0
  let expense = 0
  for (const t of transactions) {
    if (kindOf(t.category) === 'income') income += t.amount
    else expense += t.amount
  }
  return { income, expense, net: income - expense }
}

/** Income and expenses for each of the `count` months ending at `month`. */
export function monthlySeries(transactions: readonly Transaction[], month: string, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const key = addMonths(month, i - count + 1)
    return { month: key, ...totals(transactions.filter((t) => monthOf(t.date) === key)) }
  })
}

export function spendingByCategory(transactions: readonly Transaction[]) {
  const sums = new Map<Category, number>()
  for (const t of transactions) if (kindOf(t.category) === 'expense') sums.set(t.category, (sums.get(t.category) ?? 0) + t.amount)
  return [...sums].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount)
}

export function budgetStatus(transactions: readonly Transaction[], budgets: Budgets, month: string) {
  const spent = spendingByCategory(transactions.filter((t) => monthOf(t.date) === month))
  return CATEGORIES.expense
    .filter((c) => (budgets[c] ?? 0) > 0)
    .map((category: ExpenseCategory) => {
      const limit = budgets[category]!
      const used = spent.find((s) => s.category === category)?.amount ?? 0
      return { category, limit, used, ratio: used / limit, over: used > limit }
    })
}

export type FieldError = 'required' | 'amount' | 'date'
export function validateTransaction(input: TransactionInput): Partial<Record<keyof TransactionInput, FieldError>> {
  const errors: Partial<Record<keyof TransactionInput, FieldError>> = {}
  if (!input.description.trim()) errors.description = 'required'
  if (!Number.isInteger(input.amount) || input.amount <= 0 || input.amount > 1_000_000_000) errors.amount = 'amount'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || Number.isNaN(Date.parse(input.date))) errors.date = 'date'
  return errors
}

const csvCell = (value: string | number) => {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** CSV with a BOM so spreadsheet apps read accents correctly. Amounts are signed. */
export function toCsv(transactions: readonly Transaction[], categoryName: (c: Category) => string, headers: readonly string[]) {
  const rows = [...transactions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => [t.date, t.description, categoryName(t.category), kindOf(t.category), signed(t)].map(csvCell).join(','))
  return `\uFEFF${[headers.map(csvCell).join(','), ...rows].join('\r\n')}\r\n`
}
