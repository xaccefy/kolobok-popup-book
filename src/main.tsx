import React from 'react';
import ReactDOM from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './theme/kolobok.css';
import { Theme } from '@astryxdesign/core/theme';
import { themes, defaultThemeSlug } from '../astryx-themes.js';
import { kolobokTheme } from './theme/kolobok';
import './styles/popup-book.css';
import { App } from './App';

const activeTheme = kolobokTheme ?? themes[defaultThemeSlug];

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Theme theme={activeTheme} mode="light">
      <App />
    </Theme>
  </React.StrictMode>
);
