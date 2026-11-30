import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import DemoExperience from './DemoExperience.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoExperience />
  </StrictMode>,
)
