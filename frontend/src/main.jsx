import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { ClerkProvider } from '@clerk/react'
import { BrowserRouter } from 'react-router'
import "./App.css"
import "tailwindcss";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <ClerkProvider>
      <App />
    </ClerkProvider>
    </BrowserRouter>
  </StrictMode>,
)
