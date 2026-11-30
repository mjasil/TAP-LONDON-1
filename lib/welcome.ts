// Runs before first paint. The independent deadline also works if hydration fails.
export const WELCOME_TIMEOUT_MS = 2200;
export const welcomeBootstrap = `(() => {
  try {
    if (location.pathname.startsWith('/admin') || sessionStorage.getItem('tap-welcome-seen')) return;
    sessionStorage.setItem('tap-welcome-seen', '1');
    const root = document.documentElement;
    const finish = () => {
      root.removeAttribute('data-tap-welcome');
      document.querySelectorAll('[data-tap-welcome-inert]').forEach(el => {
        el.removeAttribute('inert');
        el.removeAttribute('data-tap-welcome-inert');
      });
      window.dispatchEvent(new Event('tap-welcome-finished'));
    };
    root.setAttribute('data-tap-welcome', 'loading');
    window.addEventListener('tap-welcome-dismiss', finish, { once: true });
    window.addEventListener('pagehide', finish, { once: true });
    window.setTimeout(finish, ${WELCOME_TIMEOUT_MS});
  } catch (_) { /* Storage unavailable: show the website immediately. */ }
})();`;
