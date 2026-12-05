(() => {
  'use strict';

  function followLinks(navigate) {
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
          event.metaKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || !url.pathname.endsWith('.html') ||
          (url.pathname === location.pathname && url.search === location.search)) return;
      if (navigate(url)) event.preventDefault();
    });
  }

  const host = window.parent !== window && window.parent.GULMusicHost;
  if (host) {
    window.addEventListener('guild-language-selected', host.languageSelected);
    const relay = () => host.gateChanged(window);
    new MutationObserver(relay).observe(document.body, {attributes:true, attributeFilter:['class']});
    followLinks(url => host.navigate(url));
    return;
  }

  const read = (store, key) => { try { return store.getItem(key); } catch { return null; } };
  const write = (store, key, value) => { try { store.setItem(key, value); } catch {} };
  const audio = new Audio('assets/audio/nordic-ambient.mp3');
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = .25;
  audio.id = 'guild-background-music';
  audio.hidden = true;
  document.body.append(audio);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'guild-music-toggle';
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13M9 8l12-2M9 18c0 1.7-1.8 3-4 3s-4-1.3-4-3 1.8-3 4-3 4 1.3 4 3Zm12-2c0 1.7-1.8 3-4 3s-4-1.3-4-3 1.8-3 4-3 4 1.3 4 3Z"/></svg><span></span>';
  document.body.append(button);

  let frame;
  let pending;
  let playing = false;
  let failed = false;
  const originalPage = new URL(location.href);
  const pageURL = url => url.pathname + url.search;
  const update = () => {
    const body = frame?.contentDocument?.body ?? document.body;
    button.querySelector('span').textContent = playing ? 'Music on' : failed ? 'Retry music' : 'Play music';
    button.setAttribute('aria-pressed', String(playing));
    button.hidden = body.classList.contains('has-language-gate');
  };
  const save = () => write(sessionStorage, 'gulMusicPosition', String(audio.currentTime || 0));

  async function play() {
    failed = false;
    try {
      await audio.play();
    } catch {
      failed = Boolean(audio.error);
      update();
    }
  }
  function languageSelected() {
    write(sessionStorage, 'gulMusicAllowed', '1');
    if (read(localStorage, 'gulMusicMuted') !== '1') play();
  }
  audio.addEventListener('loadedmetadata', () => {
    const position = Number(read(sessionStorage, 'gulMusicPosition'));
    if (position > 0 && position < audio.duration) audio.currentTime = position;
  }, {once:true});
  audio.addEventListener('playing', () => { playing = true; update(); });
  audio.addEventListener('pause', () => { playing = false; update(); });
  audio.addEventListener('error', () => { failed = true; playing = false; update(); });
  button.addEventListener('click', () => {
    if (audio.paused) {
      if (audio.error) audio.load();
      write(localStorage, 'gulMusicMuted', '0');
      write(sessionStorage, 'gulMusicAllowed', '1');
      play();
    } else {
      write(localStorage, 'gulMusicMuted', '1');
      save();
      audio.pause();
    }
  });
  window.addEventListener('guild-language-selected', languageSelected);
  window.addEventListener('pagehide', save);
  new MutationObserver(update).observe(document.body, {attributes:true, attributeFilter:['class']});

  function navigate(url, fromHistory = false) {
    if (!frame && !pending && audio.paused && !fromHistory) return false;
    pending?.remove();
    if (pageURL(url) === pageURL(originalPage)) {
      const previous = frame;
      frame = pending = undefined;
      document.documentElement.classList.remove('guild-music-shell');
      previous?.remove();
      document.title = originalTitle;
      if (!fromHistory) history.pushState(null, '', url.href);
      update();
      return true;
    }
    const next = document.createElement('iframe');
    next.className = 'guild-page-frame';
    next.title = 'GUL website';
    next.hidden = true;
    next.src = url.href;
    pending = next;
    let timeout;
    next.addEventListener('load', () => {
      if (pending !== next || !next.contentDocument?.querySelector('main')) return;
      clearTimeout(timeout);
      const previous = frame;
      frame = next;
      pending = undefined;
      next.hidden = false;
      document.documentElement.classList.add('guild-music-shell');
      previous?.remove();
      if (!fromHistory) history.pushState(null, '', url.href);
      document.title = next.contentDocument.title;
      if (url.hash) next.contentDocument.getElementById(url.hash.slice(1))?.scrollIntoView();
      update();
    }, {once:true});
    timeout = setTimeout(() => { if (pending === next) location.assign(url.href); }, 8000);
    document.body.append(next);
    return true;
  }

  const originalTitle = document.title;
  window.GULMusicHost = { languageSelected, navigate, gateChanged: child => {
    if (frame?.contentWindow === child) update();
  }};
  followLinks(navigate);
  window.addEventListener('popstate', () => navigate(new URL(location.href), true));
  if (read(sessionStorage, 'gulMusicAllowed') === '1' && read(localStorage, 'gulMusicMuted') !== '1' &&
      !document.body.classList.contains('has-language-gate')) play();
  update();
})();
