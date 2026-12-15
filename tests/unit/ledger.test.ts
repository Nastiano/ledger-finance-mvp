import { describe, expect, it } from 'vitest'
import { addMonths, budgetStatus, monthlySeries, presetRange, spendingByCategory, toCsv, totals, validateTransaction } from '../../src/lib/ledger.ts'
import { DEMO_BUDGETS, demoTransactions, LedgerStore } from '../../src/lib/store.ts'
import type { Transaction } from '../../src/lib/types.ts'

const t = (date: string, amount: number, category: Transaction['category'], description = 'x'): Transaction => ({ id: `${date}-${amount}`, date, amount, category, description })
const sample = [t('2027-01-05', 1000, 'salary'), t('2027-01-10', 300, 'food'), t('2027-01-20', 200, 'food'), t('2027-02-01', 500, 'housing'), t('2027-02-03', 150, 'freelance')]

describe('ledger maths', () => {
  it('totals and monthly series', () => {
    expect(totals(sample)).toEqual({ income: 1150, expense: 1000, net: 150 })
    expect(monthlySeries(sample, '2027-02', 3)).toEqual([
      { month: '2026-12', income: 0, expense: 0, net: 0 },
      { month: '2027-01', income: 1000, expense: 500, net: 500 },
      { month: '2027-02', income: 150, expense: 500, net: -350 },
    ])
  })

  it('periods and months', () => {
    expect(addMonths('2027-01', -1)).toBe('2026-12')
    expect(presetRange('month', '2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
    expect(presetRange('quarter', '2027-02')).toEqual({ from: '2026-12-01', to: '2027-02-28' })
    expect(presetRange('year', '2027-06')).toEqual({ from: '2027-01-01', to: '2027-12-31' })
  })

  it('spending and budgets', () => {
    expect(spendingByCategory(sample)).toEqual([
      { category: 'food', amount: 500 },
      { category: 'housing', amount: 500 },
    ])
    expect(budgetStatus(sample, { food: 400, leisure: 100 }, '2027-01')).toEqual([
      { category: 'food', limit: 400, used: 500, ratio: 1.25, over: true },
      { category: 'leisure', limit: 100, used: 0, ratio: 0, over: false },
    ])
  })

  it('validates entries and writes CSV', () => {
    expect(validateTransaction({ date: '2027-01-01', description: ' ', amount: 0.5, category: 'food' })).toEqual({ description: 'required', amount: 'amount' })
    expect(validateTransaction({ date: 'yesterday', description: 'a', amount: 1, category: 'food' }).date).toBe('date')
    const csv = toCsv([t('2027-01-10', 300, 'food', 'Bread, "fresh"'), t('2027-01-05', 1000, 'salary')], (c) => c, ['Date', 'Description', 'Category', 'Type', 'Amount'])
    expect(csv).toBe('\uFEFFDate,Description,Category,Type,Amount\r\n2027-01-05,x,salary,income,1000\r\n2027-01-10,"Bread, ""fresh""",food,expense,-300\r\n')
  })

  it('demo data covers six months and never the future', () => {
    const now = new Date(2027, 2, 15)
    const demo = demoTransactions(now)
    expect(new Set(demo.map((d) => d.date.slice(0, 7))).size).toBe(6)
    expect(demo.every((d) => d.date <= '2027-03-15')).toBe(true)
    expect(demoTransactions(now)).toEqual(demo)
  })
})

describe('LedgerStore (IndexedDB)', () => {
  it('seeds once, saves, edits, deletes and keeps budgets', async () => {
    const store = new LedgerStore('test')
    await store.start()
    const seeded = (await store.transactions()).length
    expect(seeded).toBeGreaterThan(40)
    expect(await store.budgets()).toEqual(DEMO_BUDGETS)
    const saved = await store.save({ date: '2027-01-02', description: ' Book ', amount: 12000, category: 'leisure' })
    expect(saved.description).toBe('Book')
    await store.save({ ...saved, amount: 15000 }, saved.id)
    expect((await store.transactions()).find((x) => x.id === saved.id)?.amount).toBe(15000)
    await store.remove(saved.id)
    await store.setBudgets({ food: 1 })
    await store.start()
    expect((await store.transactions()).length).toBe(seeded)
    expect(await store.budgets()).toEqual({ food: 1 })
  })
})
