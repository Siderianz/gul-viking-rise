(() => {
  let active;
  const root = document.documentElement;
  const reverseClass = 'gul-page-slide-reverse';
  const tabs = Array.from(document.querySelectorAll('.top-nav a[href]'), link => new URL(link.href).pathname);

  function tabIndex(url) {
    const path = url.pathname.replace(/\/$/, '/index.html').replace(/\/guide\.html$/, '/guides.html');
    return tabs.indexOf(path);
  }

  function enabled() {
    return Boolean(document.startViewTransition) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function swap(update, slide, from, to) {
    active?.skipTransition();
    root.classList.remove(reverseClass);
    if (!slide || !enabled()) {
      update();
      return;
    }
    const fromIndex = tabIndex(from);
    const toIndex = tabIndex(to);
    root.classList.toggle(reverseClass, toIndex >= 0 && toIndex < fromIndex);
    const transition = document.startViewTransition(update);
    active = transition;
    transition.finished.finally(() => {
      if (active === transition) {
        active = undefined;
        root.classList.remove(reverseClass);
      }
    }).catch(() => {});
  }

  window.GULPageMotion = { swap, enabled };
})();
