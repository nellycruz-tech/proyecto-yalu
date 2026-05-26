// src/main.jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './utils/i18n'; 
import { Toaster } from "@/components/ui/sonner" 

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    {/* Sonner usa richColors por defecto para que se vea bien */}
    <Toaster richColors position="top-right" /> 
  </StrictMode>,
)