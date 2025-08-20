import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'hsl(210, 30%, 100%)',
            color: 'hsl(210, 20%, 15%)',
            border: '1px solid hsl(210, 30%, 90%)',
            borderRadius: '8px',
            boxShadow: '0 2px 8px hsla(210, 20%, 15%, 0.08)',
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
)