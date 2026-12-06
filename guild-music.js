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
      const slide = event.detail > 0;
      if (navigate(url, slide)) event.preventDefault();
    });
  }

  const host = window.parent !== window && window.parent.GULMusicHost;
  if (host) {
    window.addEventListener('guild-language-selected', host.languageSelected);
    const relay = () => host.gateChanged(window);
    window.addEventListener('guild-language-change', relay);
    new MutationObserver(relay).observe(document.body, {attributes:true, attributeFilter:['class']});
    followLinks((url, slide) => host.navigate(url, false, slide));
    return;
  }

  const read = (store, key) => { try { return store.getItem(key); } catch { return null; } };
  const write = (store, key, value) => { try { store.setItem(key, value); } catch {} };
  const audio = new Audio();
  const fallbackSource = 'assets/audio/nordic-ambient.mp3';
  const compactSource = 'assets/audio/nordic-ambient.opus';
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = .65;
  audio.src = audio.canPlayType('audio/ogg; codecs="opus"') ? compactSource : fallbackSource;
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
  let cancelPending;
  let playing = false;
  let failed = false;
  let requested = false;
  let waiting = false;
  let recoveryTimer;
  let recovered = false;
  let resumeAt;
  let playAttempt = 0;
  let retryOnGesture = false;
  const originalPage = new URL(location.href);
  const pageURL = url => url.pathname + url.search;
  const update = () => {
    const body = frame?.contentDocument?.body ?? document.body;
    const lang = body.ownerDocument.documentElement.lang;
    const copy = window.GUL_PAGE_COPY?.[lang];
    const state = waiting ? 'loading' : playing ? 'on' : failed ? 'retry' : 'play';
    const labels = {loading:'Loading music…',on:'Music on',retry:'Retry music',play:'Play music'};
    button.querySelector('span').textContent = copy?.['music.'+state] ?? labels[state];
    button.setAttribute('aria-pressed', String(requested));
    button.setAttribute('aria-label', waiting ? (copy?.['music.cancel'] ?? 'Cancel music loading') : button.querySelector('span').textContent);
    button.hidden = body.classList.contains('has-language-gate');
  };
  function save() {
    if (audio.readyState > 0) write(sessionStorage, 'gulMusicPosition', String(audio.currentTime));
  }

  function stopRecovery() {
    clearTimeout(recoveryTimer);
    recoveryTimer = undefined;
  }

  async function play() {
    const attempt = ++playAttempt;
    retryOnGesture = false;
    requested = true;
    waiting = true;
    failed = false;
    update();
    try {
      await audio.play();
    } catch (error) {
      if (attempt !== playAttempt || !requested || error.name === 'AbortError' || audio.error) return;
      retryOnGesture = error.name === 'NotAllowedError';
      requested = waiting = false;
      update();
    }
  }

  function recover() {
    if (!requested) return;
    stopRecovery();
    if (recovered) {
      requested = waiting = playing = false;
      failed = true;
      audio.pause();
      update();
      return;
    }
    recovered = true;
    resumeAt = audio.readyState > 0 ? audio.currentTime : resumeAt;
    if (audio.error && audio.src.endsWith('.opus')) audio.src = fallbackSource;
    else audio.load();
    play();
    recoveryTimer = setTimeout(recover, 7000);
  }

  function buffer() {
    if (!requested || audio.paused) return;
    waiting = true;
    update();
    if (!recoveryTimer) recoveryTimer = setTimeout(recover, 7000);
  }
  function languageSelected() {
    write(sessionStorage, 'gulMusicAllowed', '1');
    write(localStorage, 'gulMusicMuted', '0');
    recovered = false;
    play();
  }
  audio.addEventListener('loadedmetadata', () => {
    const savedPosition = read(sessionStorage, 'gulMusicPosition');
    const position = resumeAt ?? (savedPosition === null ? 5 : Number(savedPosition));
    resumeAt = undefined;
    if (position > 0 && position < audio.duration) audio.currentTime = position;
  });
  audio.addEventListener('playing', () => {
    if (!requested) return;
    stopRecovery();
    playing = true;
    waiting = false;
    update();
  });
  audio.addEventListener('waiting', buffer);
  audio.addEventListener('stalled', () => {
    if (audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) buffer();
  });
  audio.addEventListener('pause', () => { playing = false; update(); });
  audio.addEventListener('error', recover);
  button.addEventListener('click', () => {
    if (!requested) {
      recovered = false;
      if (audio.error) audio.load();
      write(localStorage, 'gulMusicMuted', '0');
      write(sessionStorage, 'gulMusicAllowed', '1');
      play();
    } else {
      requested = waiting = playing = false;
      retryOnGesture = false;
      stopRecovery();
      write(localStorage, 'gulMusicMuted', '1');
      save();
      audio.pause();
    }
  });
  document.addEventListener('click', event => {
    if (retryOnGesture && event.isTrusted && !button.contains(event.target) &&
        !event.target.closest('[data-lang-choice]') && read(localStorage, 'gulMusicMuted') !== '1') play();
  });
  window.addEventListener('guild-language-selected', languageSelected);
  window.addEventListener('guild-language-change', update);
  window.addEventListener('pagehide', save);
  new MutationObserver(update).observe(document.body, {attributes:true, attributeFilter:['class']});

  let navigation = 0;
  function navigate(url, fromHistory = false, slide = false) {
    if (!frame && !pending && !requested && !fromHistory &&
        !(slide && window.GULPageMotion?.enabled())) return false;
    const from = new URL(location.href);
    const change = ++navigation;
    function swap(update) {
      const commit = () => { if (change === navigation) update(); };
      if (window.GULPageMotion) window.GULPageMotion.swap(commit, slide, from, url);
      else commit();
    }
    cancelPending?.();
    pending?.remove();
    pending = undefined;
    if (pageURL(url) === pageURL(originalPage)) {
      swap(() => {
        const previous = frame;
        frame = undefined;
        document.documentElement.classList.remove('guild-music-shell');
        previous?.remove();
        document.title = originalTitle;
        if (!fromHistory) history.pushState(null, '', url.href);
        update();
      });
      return true;
    }
    const next = document.createElement('iframe');
    next.className = 'guild-page-frame';
    next.title = 'GUL website';
    next.hidden = true;
    next.src = url.href;
    pending = next;
    let readyObserver;
    const timeout = setTimeout(() => {
      if (pending !== next) return;
      cancelPending?.();
      location.assign(url.href);
    }, 8000);
    cancelPending = () => {
      clearTimeout(timeout);
      readyObserver?.disconnect();
      cancelPending = undefined;
    };
    next.addEventListener('load', () => {
      if (pending !== next || !next.contentDocument?.querySelector('main')) return;
      const guide = next.contentDocument.querySelector('#guide-app');
      const reveal = () => {
        if (pending !== next || guide?.getAttribute('aria-busy') === 'true') return;
        cancelPending?.();
        swap(() => {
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
        });
      };
      if (guide?.getAttribute('aria-busy') === 'true') {
        readyObserver = new MutationObserver(reveal);
        readyObserver.observe(guide, {attributes:true, attributeFilter:['aria-busy']});
      } else reveal();
    }, {once:true});
    document.body.append(next);
    return true;
  }

  const originalTitle = document.title;
  window.GULMusicHost = { languageSelected, navigate, gateChanged: child => {
    if (frame?.contentWindow === child) update();
  }};
  followLinks((url, slide) => navigate(url, false, slide));
  window.addEventListener('popstate', () => navigate(new URL(location.href), true));
  if (read(sessionStorage, 'gulMusicAllowed') === '1' && read(localStorage, 'gulMusicMuted') !== '1' &&
      !document.body.classList.contains('has-language-gate')) play();
  update();
})();
