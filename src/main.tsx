import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GameView } from './GameView'
import './index.css'

const rootElement = document.getElementById('root')
if (rootElement === null) {
  throw new Error('Missing #root element in index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <GameView />
  </StrictMode>,
)
