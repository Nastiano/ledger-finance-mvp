import '@fontsource-variable/newsreader'
import '@fontsource-variable/public-sans'
import '@fontsource-variable/archivo/wdth.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LedgerStore } from './lib/store.ts'
import { Root } from './Root.tsx'

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <Root store={new LedgerStore()} />
  </StrictMode>,
)
