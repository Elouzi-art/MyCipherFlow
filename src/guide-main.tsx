import {MotionConfig} from 'motion/react';
import {createRoot} from 'react-dom/client';
import GuideApp from './GuideApp.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  // Follow the OS "reduce motion" setting for every Motion animation.
  <MotionConfig reducedMotion="user">
    <GuideApp />
  </MotionConfig>,
);
