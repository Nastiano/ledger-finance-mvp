export const fieldClass = 'h-11 w-full rounded-md border border-rule bg-white px-3 text-[15px] aria-invalid:border-expense'
export const labelClass = 'grid content-start gap-1.5 text-sm font-semibold'
export const errorClass = 'text-sm font-medium text-expense'
export const primaryButton = 'inline-flex h-11 items-center justify-center gap-1.5 rounded-md bg-ink px-5 font-semibold text-white disabled:opacity-60'
export const quietButton = 'inline-flex h-11 items-center justify-center gap-1.5 rounded-md px-4 font-semibold hover:bg-paper'
export const describedBy = (id: string, error?: string) => ({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined })
