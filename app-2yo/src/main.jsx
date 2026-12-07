import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/design-system-2yo.css';

// スマホ・タブレット向け オフラインPWA Service Worker登録（2歳児アプリ専用スコープ）
if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
