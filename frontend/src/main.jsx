import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

let bandeau = null

if (import.meta.env.VITE_DEMO === '1') {
  const [{ installerApiDemo }, { default: BandeauDemo }] = await Promise.all([
    import('./demo/apiDemo.js'),
    import('./demo/BandeauDemo.jsx'),
  ])
  await installerApiDemo()
  bandeau = <BandeauDemo />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
    {bandeau}
  </StrictMode>,
)
