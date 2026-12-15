import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { LedgerStore } from '../lib/store.ts'
import type { Budgets, TransactionInput } from '../lib/types.ts'

export function useLedger(store: LedgerStore) {
  const client = useQueryClient()
  const ready = useQuery({ queryKey: ['ledger', 'ready'], queryFn: () => store.start().then(() => true), staleTime: Infinity })
  const transactions = useQuery({ queryKey: ['ledger', 'transactions'], queryFn: () => store.transactions(), enabled: ready.isSuccess })
  const budgets = useQuery({ queryKey: ['ledger', 'budgets'], queryFn: () => store.budgets(), enabled: ready.isSuccess })
  const onSettled = () => client.invalidateQueries({ queryKey: ['ledger'], predicate: (q) => q.queryKey[1] !== 'ready' })
  return {
    loading: ready.isPending || transactions.isPending || budgets.isPending,
    error: ready.error ?? transactions.error ?? budgets.error,
    retry: () => (ready.isError ? ready.refetch() : onSettled()),
    transactions: transactions.data ?? [],
    budgets: budgets.data ?? {},
    save: useMutation({ mutationFn: ({ input, id }: { input: TransactionInput; id?: string }) => store.save(input, id), onSettled }),
    remove: useMutation({ mutationFn: (id: string) => store.remove(id), onSettled }),
    setBudgets: useMutation({ mutationFn: (next: Budgets) => store.setBudgets(next), onSettled }),
    reset: useMutation({ mutationFn: () => store.reset(), onSettled }),
  }
}
