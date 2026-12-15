import { QueryClient } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LedgerStore } from '../../src/lib/store.ts'
import { Root } from '../../src/Root.tsx'

function setup() {
  render(<Root store={new LedgerStore()} client={new QueryClient({ defaultOptions: { queries: { retry: false } } })} />)
  return userEvent.setup()
}

describe('Ledger', () => {
  it('adds an expense and updates totals', async () => {
    const user = setup()
    const before = (await screen.findAllByTestId('entry')).length
    const expenses = () => screen.getByText('Expenses', { selector: 'dt' }).nextElementSibling!.textContent
    const start = expenses()
    await user.click(screen.getByRole('button', { name: 'New entry' }))
    const dialog = within(screen.getByRole('dialog'))
    await user.click(dialog.getByRole('button', { name: 'Save' }))
    expect(dialog.getByText('This field is required.')).toBeTruthy()
    expect(dialog.getByText('Enter a whole amount greater than 0.')).toBeTruthy()
    await user.type(dialog.getByLabelText('Description'), 'Bookshop')
    await user.type(dialog.getByLabelText('Amount (CLP)'), '25000')
    await user.selectOptions(dialog.getByLabelText('Category'), 'Leisure')
    await user.click(dialog.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.getAllByTestId('entry')).toHaveLength(before + 1))
    expect(expenses()).not.toBe(start)
    expect(screen.getByText('Bookshop')).toBeTruthy()
  })

  it('switches type, filters by category and edits budgets', async () => {
    const user = setup()
    await screen.findAllByTestId('entry')
    await user.selectOptions(screen.getByLabelText('Category'), 'Housing')
    expect(screen.getAllByTestId('entry')).toHaveLength(1)
    expect(screen.queryByRole('columnheader', { name: 'Balance' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Edit budgets' }))
    const dialog = within(screen.getByRole('dialog'))
    await user.type(dialog.getByLabelText('Health'), '50000')
    await user.click(dialog.getByRole('button', { name: 'Save budgets' }))
    await waitFor(() => expect(screen.getAllByTestId('budget')).toHaveLength(5))
  })
})
