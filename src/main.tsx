import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { installApiFetchRouting } from './utils/apiBase';
import './index.css';

installApiFetchRouting();
createRoot(document.getElementById('root')!).render(<App />);
