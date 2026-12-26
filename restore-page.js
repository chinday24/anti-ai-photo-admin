// Remember only the visible menu item and vertical position in this tab.
const root = document.getElementById('app');
const key = 'admin:reload:' + location.pathname;
const menu = 'aside button.menu[data-act="page"]';
let saved;
try {
  if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
    saved = JSON.parse(sessionStorage.getItem(key));
  }
  sessionStorage.removeItem(key);
} catch { /* Storage may be disabled. */ }

addEventListener('pagehide', () => {
  const current = root.querySelector(menu + '.on');
  try {
    if (current) sessionStorage.setItem(key, JSON.stringify({
      page: current.dataset.id, y: window.scrollY
    }));
    else sessionStorage.removeItem(key);
  } catch { /* Keep navigation usable in private mode. */ }
});

if (saved && typeof saved.page === 'string') {
  let selected = false;
  const restore = () => {
    const items = [...root.querySelectorAll(menu)];
    if (!items.length) {
      if (root.querySelector('form')) observer.disconnect();
      return;
    }
    // Only navigate through the menu rendered for the authenticated user.
    const target = items.find(item => item.dataset.id === saved.page);
    if (!target) return observer.disconnect();
    if (!target.classList.contains('on')) {
      if (selected) return observer.disconnect();
      selected = true;
      target.click();
      return;
    }
    if (root.querySelector('main .skeleton')) return;
    observer.disconnect();
    if (Number.isFinite(saved.y) && saved.y > 0) {
      requestAnimationFrame(() => {
        if (root.querySelector(menu + '.on')?.dataset.id === saved.page)
          window.scrollTo(0, saved.y);
      });
    }
  };
  const observer = new MutationObserver(restore);
  observer.observe(root, { childList: true });
  restore();
}
