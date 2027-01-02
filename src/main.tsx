import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Bundle only Arabic and Latin subsets of Readex Pro to keep initial payload lean.
import '@fontsource/readex-pro/arabic-300.css'
import '@fontsource/readex-pro/arabic-400.css'
import '@fontsource/readex-pro/arabic-500.css'
import '@fontsource/readex-pro/arabic-600.css'
import '@fontsource/readex-pro/arabic-700.css'
import '@fontsource/readex-pro/latin-300.css'
import '@fontsource/readex-pro/latin-400.css'
import '@fontsource/readex-pro/latin-500.css'
import '@fontsource/readex-pro/latin-600.css'
import '@fontsource/readex-pro/latin-700.css'

import './styles/tokens.css'
import './styles/global.css'
import './styles/foundation.css'
import './styles/world.css'
import './styles/flappy.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
