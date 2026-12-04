import {createRoot} from 'react-dom/client';
import { lazy, Suspense } from 'react';
import App from './App.tsx';
import './index.css';
import { I18nProvider } from './i18n';
import { IMPORT_RECEIVER_PARAM } from './utils/marketImport';

// Вкладка импорта с телефона (её открывает закладка со страницы 1688) — без витрины.
const ImportReceiver = lazy(() => import('./components/ImportReceiver'));
const isImportReceiver = new URLSearchParams(window.location.search).get(IMPORT_RECEIVER_PARAM) === '1';

// iOS Safari ignores user-scalable=no; block its pinch gesture so the shop behaves like an app.
for (const type of ['gesturestart', 'gesturechange']) {
  document.addEventListener(type, (event) => event.preventDefault(), { passive: false });
}

createRoot(document.getElementById('root')!).render(
  isImportReceiver ? (
    <Suspense fallback={null}>
      <ImportReceiver />
    </Suspense>
  ) : (
    <I18nProvider>
      <App />
    </I18nProvider>
  ),
);
