(function () {
  'use strict';

  // 1. Two-state dark/light theme toggle (follows modern-web-guidance dark-mode-toggle)
  var metaScheme = document.querySelector('meta[name="color-scheme"]');
  var themeBtn = document.querySelector('[data-theme-toggle]');
  var mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function osScheme() {
    return mqDark && mqDark.matches ? 'dark' : 'light';
  }

  function currentRenderedScheme() {
    var val = metaScheme ? metaScheme.getAttribute('content') : 'light dark';
    if (val === 'light' || val === 'dark') return val;
    return osScheme();
  }

  function applyStoredScheme() {
    if (!metaScheme) return;
    try {
      var stored = localStorage.getItem('color-scheme');
      metaScheme.setAttribute('content', stored === 'light' || stored === 'dark' ? stored : 'light dark');
    } catch (_) {
      metaScheme.setAttribute('content', 'light dark');
    }
    if (themeBtn) {
      var next = currentRenderedScheme() === 'dark' ? 'light' : 'dark';
      themeBtn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      themeBtn.setAttribute('title', 'Switch to ' + next + ' theme');
    }
  }

  if (themeBtn && metaScheme) {
    applyStoredScheme();
    themeBtn.addEventListener('click', function () {
      var target = currentRenderedScheme() === 'dark' ? 'light' : 'dark';
      try {
        if (target === osScheme()) {
          localStorage.removeItem('color-scheme');
          metaScheme.setAttribute('content', 'light dark');
        } else {
          localStorage.setItem('color-scheme', target);
          metaScheme.setAttribute('content', target);
        }
      } catch (_) {
        metaScheme.setAttribute('content', target);
      }
      var next = currentRenderedScheme() === 'dark' ? 'light' : 'dark';
      themeBtn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      themeBtn.setAttribute('title', 'Switch to ' + next + ' theme');
    });

    window.addEventListener('storage', function (e) {
      if (e.key === 'color-scheme') applyStoredScheme();
    });

    if (mqDark && mqDark.addEventListener) {
      mqDark.addEventListener('change', applyStoredScheme);
    }
  }

  // 2. Mobile navigation menu
  var menuBtn = document.querySelector('[data-menu-toggle]');
  var navList = document.getElementById('primary-nav');

  function setMenu(open) {
    if (!menuBtn || !navList) return;
    navList.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  if (menuBtn && navList) {
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!navList.classList.contains('open'));
    });

    navList.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('click', function (e) {
      if (navList.classList.contains('open') && !navList.contains(e.target) && e.target !== menuBtn) {
        setMenu(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navList.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  // 3. Copy to clipboard with fallback + VoiceOver repeat safety
  var lastCopyMsg = '';
  function fallbackCopy(text) {
    var prev = document.activeElement;
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try {
      return document.execCommand('copy');
    } finally {
      ta.remove();
      if (prev && prev.focus) prev.focus({ preventScroll: true });
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var text = btn.getAttribute('data-copy') || '';
    var tip = btn.parentElement ? btn.parentElement.querySelector('.copy-tip') : null;
    if (!text) return;

    function done(ok) {
      if (!tip) return;
      clearTimeout(btn._copyTimer);
      var msg = ok ? 'Copied' : 'Copy failed';
      if (msg === lastCopyMsg) msg += '\u00A0';
      lastCopyMsg = msg;
      tip.textContent = msg;
      tip.classList.toggle('fail', !ok);
      tip.classList.add('show');
      btn._copyTimer = setTimeout(function () {
        tip.classList.remove('show', 'fail');
        tip.textContent = '';
      }, 1900);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { done(true); },
        function () { done(fallbackCopy(text)); }
      );
    } else {
      done(fallbackCopy(text));
    }
  });

  // 4. Print buttons
  document.querySelectorAll('[data-print]').forEach(function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });
})();
