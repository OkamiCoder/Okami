import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/App';
import { Language } from './i18n';
import './styles/hud.scss';
import './styles/hero.scss';
import './styles/sections.scss';
import './styles/responsive.scss';
createRoot(document.getElementById('root')!).render(<StrictMode><Language><App /></Language></StrictMode>);
