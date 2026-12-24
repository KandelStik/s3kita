import { createRoot } from 'react-dom/client';

import { App } from './App.jsx';

// Urutan import CSS penting: gaya aplikasi dulu, lalu Tailwind.
import './styles/base.css';
import './styles/components.css';
import './styles/tailwind.css';

createRoot(document.getElementById('root')).render(<App />);
