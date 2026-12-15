export type Kind = 'income' | 'expense'

export const CATEGORIES = {
  income: ['salary', 'freelance', 'otherIncome'],
  expense: ['housing', 'food', 'transport', 'utilities', 'health', 'leisure', 'otherExpense'],
} as const
export type Category = (typeof CATEGORIES)[Kind][number]
export type ExpenseCategory = (typeof CATEGORIES)['expense'][number]

export const kindOf = (category: Category): Kind => ((CATEGORIES.income as readonly string[]).includes(category) ? 'income' : 'expense')

export interface Transaction {
  id: string
  /** Calendar date, yyyy-mm-dd. */
  date: string
  description: string
  /** Whole Chilean pesos, always positive; the category decides income or expense. */
  amount: number
  category: Category
}
export type TransactionInput = Omit<Transaction, 'id'>

/** Monthly spending limit per expense category, in CLP. */
export type Budgets = Partial<Record<ExpenseCategory, number>>
