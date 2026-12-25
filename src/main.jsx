import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App.jsx';

/**
 * main.jsx
 * --------
 * Application entry point. Imports global Tailwind styles and mounts <App />
 * into the #root element defined in index.html.
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
