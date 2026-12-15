import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { addMonths, dayString, monthBounds } from './ledger.ts'
import type { Budgets, Category, Transaction, TransactionInput } from './types.ts'

interface LedgerDB extends DBSchema {
  transactions: { key: string; value: Transaction; indexes: { date: string } }
  settings: { key: string; value: Budgets }
}

/** Everything lives in this browser's IndexedDB. Nothing is sent anywhere. */
export class LedgerStore {
  private db: Promise<IDBPDatabase<LedgerDB>> | null = null
  private readonly name: string
  constructor(name = 'ledger') {
    this.name = name
  }
  private open() {
    this.db ??= openDB<LedgerDB>(this.name, 1, {
      upgrade(db) {
        const store = db.createObjectStore('transactions', { keyPath: 'id' })
        store.createIndex('date', 'date')
        db.createObjectStore('settings')
      },
    })
    return this.db
  }
  /** Seeds the demo data on first use. */
  async start(now = new Date()) {
    const db = await this.open()
    if ((await db.count('transactions')) === 0 && !(await db.get('settings', 'seeded'))) await this.reset(now)
  }
  async transactions() {
    return (await this.open()).getAllFromIndex('transactions', 'date')
  }
  async budgets(): Promise<Budgets> {
    return ((await (await this.open()).get('settings', 'budgets')) as Budgets | undefined) ?? {}
  }
  async save(input: TransactionInput, id?: string) {
    const record = { ...input, description: input.description.trim(), id: id ?? crypto.randomUUID() }
    await (await this.open()).put('transactions', record)
    return record
  }
  async remove(id: string) {
    await (await this.open()).delete('transactions', id)
  }
  async setBudgets(budgets: Budgets) {
    await (await this.open()).put('settings', budgets, 'budgets')
  }
  async reset(now = new Date()) {
    const db = await this.open()
    const tx = db.transaction(['transactions', 'settings'], 'readwrite')
    await tx.objectStore('transactions').clear()
    for (const t of demoTransactions(now)) await tx.objectStore('transactions').put(t)
    await tx.objectStore('settings').put(DEMO_BUDGETS, 'budgets')
    await tx.objectStore('settings').put({}, 'seeded')
    await tx.done
  }
}

export const DEMO_BUDGETS: Budgets = { food: 320_000, transport: 90_000, leisure: 120_000, utilities: 110_000 }

/** Six months of invented household figures, the same on every reset for a given month. */
export function demoTransactions(now = new Date()): Transaction[] {
  const current = dayString(now).slice(0, 7)
  const today = dayString(now)
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const out: Transaction[] = []
  const add = (date: string, description: string, amount: number, category: Category) => {
    if (date <= today) out.push({ id: `demo-${out.length}`, date, description, amount: Math.round(amount / 10) * 10, category })
  }
  for (let i = 5; i >= 0; i--) {
    const month = addMonths(current, -i)
    const last = Number(monthBounds(month).to.slice(8))
    const day = (d: number) => `${month}-${String(Math.min(d, last)).padStart(2, '0')}`
    add(day(1), 'Rent', 450_000, 'housing')
    add(day(5), 'Salary', 1_350_000, 'salary')
    add(day(8), 'Electricity and water', 62_000 + rand() * 18_000, 'utilities')
    add(day(9), 'Internet and phone', 32_990, 'utilities')
    if (i % 2 === 0) add(day(14 + Math.floor(rand() * 8)), 'Design project invoice', 180_000 + rand() * 220_000, 'freelance')
    for (let w = 0; w < 4; w++) add(day(3 + w * 7), 'Supermarket', 52_000 + rand() * 38_000, 'food')
    for (let w = 0; w < 3; w++) add(day(6 + w * 8), 'Café and lunch', 9_000 + rand() * 14_000, 'food')
    add(day(10), 'Transit card top-up', 30_000, 'transport')
    add(day(24), 'Transit card top-up', 30_000, 'transport')
    if (rand() > 0.5) add(day(19), 'Fuel', 38_000 + rand() * 12_000, 'transport')
    add(day(12 + Math.floor(rand() * 10)), rand() > 0.5 ? 'Cinema' : 'Concert tickets', 18_000 + rand() * 40_000, 'leisure')
    add(day(26), 'Dinner out', 32_000 + rand() * 30_000, 'leisure')
    if (i === 2) add(day(16), 'Dentist', 85_000, 'health')
    if (i === 4) add(day(11), 'Pharmacy', 23_500, 'health')
    if (i === 1) add(day(20), 'Sold old bicycle', 120_000, 'otherIncome')
    if (i === 3) add(day(22), 'Birthday gift', 35_000, 'otherExpense')
  }
  return out
}
