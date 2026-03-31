import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AppRoutes } from './routes/AppRoutes.jsx'
import { ThemeProvider } from './providers/ThemeProvider.jsx'

const savedTheme = localStorage.getItem('theme') || 'light';
const root = document.documentElement;
const body = document.body;
root.classList.toggle('dark', savedTheme === 'dark');
body.classList.toggle('dark', savedTheme === 'dark');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  </StrictMode>,
)
