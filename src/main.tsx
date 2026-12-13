import {MotionConfig} from 'motion/react';
import {createRoot} from 'react-dom/client';
import {I18nProvider} from './i18n';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  // Follow the OS "reduce motion" setting for every Motion animation.
  <MotionConfig reducedMotion="user">
    <I18nProvider>
      <App />
    </I18nProvider>
  </MotionConfig>,
);
