import { createRoot } from 'react-dom/client';
import { PitchDeck } from './components/PitchDeck';
import './index.css';

createRoot(document.getElementById('deck-root')!).render(<PitchDeck />);
