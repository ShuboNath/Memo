import { mount } from 'svelte';
import './theme/tokens.css';
import './theme/questions.css';
import App from './App.svelte';
import { startApp } from './lib/app.svelte';
import { setupServiceWorker } from './pwa/update.svelte';
import { read as readRoute } from './lib/router.svelte';

// Android "Share to Mémo": the share target opens ./?text=... — keep the text
// for the Import screen and clean the address.
const params = new URLSearchParams(location.search);
const shared = [params.get('title'), params.get('text'), params.get('url')].filter(Boolean).join('\n');
if (shared) {
  sessionStorage.setItem('memo-shared', shared);
  history.replaceState(null, '', location.pathname + '#/import?shared=1');
  readRoute();
}

const app = mount(App, { target: document.getElementById('app')! });

const started = performance.now();
startApp()
  .catch((err) => {
    console.error(err);
    document.getElementById('app')!.textContent =
      'Mémo could not open its storage. If you are in a private window, open Mémo in a normal window.';
  })
  .finally(() => {
    // Keep the launch screen visible briefly so it fades in and out smoothly.
    const wait = Math.max(0, 450 - (performance.now() - started));
    setTimeout(() => {
      const s = document.getElementById('splash');
      s?.classList.add('hide');
      setTimeout(() => s?.remove(), 300);
    }, wait);
  });

setupServiceWorker();

export default app;
