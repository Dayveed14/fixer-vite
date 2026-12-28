import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
// All backend calls go through src/api/client.js (base URL, cookies,
// CSRF header, timeouts, error normalisation).
import './App.css';
import './styles/tech.css';
import App from './App';
import ErrorBoundary from './components/components/ErrorBoundary';
// After a new version goes live, a tab left open asks for files that no
// longer exist. Reload once to get the new version.
window.addEventListener('vite:preloadError', (event) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('fixer:reloaded')) < 60000) return;
    sessionStorage.setItem('fixer:reloaded', String(Date.now()));
  } catch {
    return;
  }
  event.preventDefault();
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary fullPage>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </ErrorBoundary>
);
