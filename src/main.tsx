import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

window.addEventListener('contextmenu', e => e.preventDefault());

createRoot(document.getElementById('root')!).render(<App />);
