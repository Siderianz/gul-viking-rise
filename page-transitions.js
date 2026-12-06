(() => {
  let active;

  function enabled() {
    return Boolean(document.startViewTransition) &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function swap(update, slide) {
    active?.skipTransition();
    if (!slide || !enabled()) {
      update();
      return;
    }
    const transition = document.startViewTransition(update);
    active = transition;
    transition.finished.finally(() => {
      if (active === transition) active = undefined;
    }).catch(() => {});
  }

  window.GULPageMotion = { swap, enabled };
})();
