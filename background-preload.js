// Warm the destination only when the user points at a navigation link.
document.addEventListener('pointerover', event => {
  const link = event.target.closest('.top-nav a[href]');
  if (!link || link.dataset.prepared || event.pointerType === 'touch') return;

  link.dataset.prepared = '1';
  const hint = document.createElement('link');
  hint.rel = 'prefetch';
  hint.href = link.href;
  document.head.append(hint);
}, { passive: true });
