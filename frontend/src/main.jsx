import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { ClerkProvider } from '@clerk/react'
import { BrowserRouter } from 'react-router'
import { QueryClient,QueryClientProvider } from '@tanstack/react-query'

import "./App.css"
import "tailwindcss";

const queryClient = new QueryClient(); //central cache and config 

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <ClerkProvider>
      <QueryClientProvider client={queryClient}>

      <App />
      </QueryClientProvider>
    </ClerkProvider>
    </BrowserRouter>
  </StrictMode>,
)




