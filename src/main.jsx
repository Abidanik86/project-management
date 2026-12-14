import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'
import { SEED_VERSION } from './utils/constants'
import { migrateSeedIfNeeded } from './utils/storage'

// Runs before any context reads storage, so a browser holding data from an
// older seed version starts from the current blank workspace.
migrateSeedIfNeeded(SEED_VERSION)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
