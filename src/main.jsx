import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource-variable/geist/wght.css'
import App from './App'
import './styles.css'
import './extra.css'
import './demos.css'
import './additions.css'
import './refresh.css'
import './palettes.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
