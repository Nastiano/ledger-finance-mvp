import { createContext, useContext } from 'react'
import type { FieldError, Preset } from './ledger.ts'
import type { Category } from './types.ts'

const en = {
  locale: 'en-US',
  frame: { project: '05 / Ledger', back: 'Portfolio', demo: 'Demo data', language: 'Language' },
  title: 'Ledger',
  tagline: 'Personal finances: income and expenses, monthly budgets, a running balance and charts.',
  privacy: 'Stored only in this browser (IndexedDB). No bank connections; nothing leaves your device.',
  fictional: 'The figures loaded at first are invented examples.',
  categories: {
    salary: 'Salary', freelance: 'Freelance', otherIncome: 'Other income',
    housing: 'Housing', food: 'Food', transport: 'Transport', utilities: 'Utilities', health: 'Health', leisure: 'Leisure', otherExpense: 'Other expense',
  } satisfies Record<Category, string>,
  kinds: { income: 'Income', expense: 'Expenses' },
  period: {
    label: 'Period', previous: 'Previous month', next: 'Next month',
    presets: { month: 'Month', quarter: 'Last 3 months', year: 'Year', custom: 'Custom' } satisfies Record<Preset, string>,
    from: 'From', to: 'To',
  },
  summary: { net: 'Net for the period', income: 'Income', expense: 'Expenses', balance: 'Balance to date', count: (n: number) => `${n} ${n === 1 ? 'entry' : 'entries'}` },
  charts: {
    monthly: 'Income and expenses, last 6 months', byCategory: 'Spending by category', noSpending: 'No expenses in this period.',
    table: 'Show as table', month: 'Month', amount: 'Amount', share: 'Share',
  },
  budgets: {
    title: 'Budgets', of: (used: string, limit: string) => `${used} of ${limit}`, over: (amount: string) => `${amount} over`, left: (amount: string) => `${amount} left`,
    none: 'No budgets set.', edit: 'Edit budgets', monthOf: (month: string) => `For ${month}`, limit: 'Monthly limit (CLP)', hint: 'Leave empty for no budget.', save: 'Save budgets',
  },
  list: {
    title: 'Entries', search: 'Search entries', placeholder: 'Search description', all: 'All categories', category: 'Category',
    date: 'Date', description: 'Description', amount: 'Amount', balance: 'Balance', actions: 'Actions',
    empty: 'No entries match this period and filter.', edit: (d: string) => `Edit “${d}”`,
    add: 'New entry', export: 'Export CSV', reset: 'Reset demo', csvHeaders: ['Date', 'Description', 'Category', 'Type', 'Amount (CLP)'],
  },
  form: {
    newEntry: 'New entry', editEntry: 'Edit entry', kind: 'Type', date: 'Date', description: 'Description', amount: 'Amount (CLP)', category: 'Category',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', confirm: 'Delete', confirmDelete: 'Delete this entry?', close: 'Close',
    errors: { required: 'This field is required.', amount: 'Enter a whole amount greater than 0.', date: 'Enter a valid date.' } satisfies Record<FieldError, string>,
  },
  messages: {
    saved: 'Entry saved.', deleted: 'Entry deleted.', budgets: 'Budgets saved.', exported: 'CSV downloaded.', reset: 'Demo data restored.',
    error: 'That change was not saved: ', loading: 'Opening your ledger…', loadError: 'This browser could not open its local storage (IndexedDB).', retry: 'Try again',
  },
}
export type Messages = typeof en

const es: Messages = {
  locale: 'es-CL',
  frame: { project: '05 / Ledger', back: 'Portafolio', demo: 'Datos de demo', language: 'Idioma' },
  title: 'Ledger',
  tagline: 'Finanzas personales: ingresos y gastos, presupuestos mensuales, saldo acumulado y gráficos.',
  privacy: 'Se guarda solo en este navegador (IndexedDB). Sin conexión a bancos; nada sale de tu dispositivo.',
  fictional: 'Las cifras cargadas al inicio son ejemplos inventados.',
  categories: {
    salary: 'Sueldo', freelance: 'Trabajos independientes', otherIncome: 'Otros ingresos',
    housing: 'Vivienda', food: 'Alimentación', transport: 'Transporte', utilities: 'Servicios básicos', health: 'Salud', leisure: 'Ocio', otherExpense: 'Otros gastos',
  },
  kinds: { income: 'Ingresos', expense: 'Gastos' },
  period: {
    label: 'Período', previous: 'Mes anterior', next: 'Mes siguiente',
    presets: { month: 'Mes', quarter: 'Últimos 3 meses', year: 'Año', custom: 'Personalizado' },
    from: 'Desde', to: 'Hasta',
  },
  summary: { net: 'Resultado del período', income: 'Ingresos', expense: 'Gastos', balance: 'Saldo a la fecha', count: (n: number) => `${n} ${n === 1 ? 'movimiento' : 'movimientos'}` },
  charts: {
    monthly: 'Ingresos y gastos, últimos 6 meses', byCategory: 'Gasto por categoría', noSpending: 'Sin gastos en este período.',
    table: 'Ver como tabla', month: 'Mes', amount: 'Monto', share: 'Proporción',
  },
  budgets: {
    title: 'Presupuestos', of: (used: string, limit: string) => `${used} de ${limit}`, over: (amount: string) => `${amount} excedido`, left: (amount: string) => `quedan ${amount}`,
    none: 'Sin presupuestos definidos.', edit: 'Editar presupuestos', monthOf: (month: string) => `Para ${month}`, limit: 'Límite mensual (CLP)', hint: 'Déjalo vacío para no tener presupuesto.', save: 'Guardar presupuestos',
  },
  list: {
    title: 'Movimientos', search: 'Buscar movimientos', placeholder: 'Buscar descripción', all: 'Todas las categorías', category: 'Categoría',
    date: 'Fecha', description: 'Descripción', amount: 'Monto', balance: 'Saldo', actions: 'Acciones',
    empty: 'Ningún movimiento coincide con este período y filtro.', edit: (d: string) => `Editar “${d}”`,
    add: 'Nuevo movimiento', export: 'Exportar CSV', reset: 'Restaurar demo', csvHeaders: ['Fecha', 'Descripción', 'Categoría', 'Tipo', 'Monto (CLP)'],
  },
  form: {
    newEntry: 'Nuevo movimiento', editEntry: 'Editar movimiento', kind: 'Tipo', date: 'Fecha', description: 'Descripción', amount: 'Monto (CLP)', category: 'Categoría',
    save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar', confirm: 'Eliminar', confirmDelete: '¿Eliminar este movimiento?', close: 'Cerrar',
    errors: { required: 'Este campo es obligatorio.', amount: 'Ingresa un monto entero mayor que 0.', date: 'Ingresa una fecha válida.' },
  },
  messages: {
    saved: 'Movimiento guardado.', deleted: 'Movimiento eliminado.', budgets: 'Presupuestos guardados.', exported: 'CSV descargado.', reset: 'Datos de demo restaurados.',
    error: 'El cambio no se guardó: ', loading: 'Abriendo tu libro…', loadError: 'Este navegador no pudo abrir su almacenamiento local (IndexedDB).', retry: 'Reintentar',
  },
}

export type Lang = 'en' | 'es'
export const messages: Record<Lang, Messages> = { en, es }
export function initialLang(): Lang {
  try {
    const stored = localStorage.getItem('ledger.lang')
    if (stored === 'en' || stored === 'es') return stored
  } catch {
    // Storage unavailable.
  }
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en'
}
export const I18nContext = createContext<{ lang: Lang; m: Messages; setLang: (lang: Lang) => void }>({ lang: 'en', m: en, setLang: () => {} })
export const useI18n = () => useContext(I18nContext)

/** Chilean pesos, no decimals. Spanish uses dots for thousands; English uses commas. */
export const clp = (locale: string, value: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value)
export const monthName = (locale: string, month: string, style: 'long' | 'short' = 'long') => {
  const [y, m] = month.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, { month: style, year: style === 'long' ? 'numeric' : undefined }).format(new Date(y, m - 1, 15))
}
