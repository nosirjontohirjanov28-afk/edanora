import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

// Register PWA service worker for offline caching and Android/iOS installability
registerSW({ immediate: true });

// Dynamically resolve canonical & OpenGraph URLs for search engine indexing
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const currentUrl = window.location.origin + window.location.pathname;
  const originUrl = window.location.origin;

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = currentUrl;

  let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement('meta');
    ogUrl.setAttribute('property', 'og:url');
    document.head.appendChild(ogUrl);
  }
  ogUrl.setAttribute('content', currentUrl);

  const ogImage = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
  if (ogImage) ogImage.setAttribute('content', `${originUrl}/og-cover.jpg`);

  const twImage = document.querySelector<HTMLMetaElement>('meta[name="twitter:image"]');
  if (twImage) twImage.setAttribute('content', `${originUrl}/og-cover.jpg`);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
