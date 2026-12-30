/* Progressive enhancement: adaptive navbar layout, clipboard copy, print trigger.
   Site remains fully readable and navigable even if JS is disabled. */

(function () {
  'use strict';

  /* 1. Responsive navbar: switch between collapsed popover and inline row
        by measuring natural row width rather than guessing a breakpoint. */
  const header = document.querySelector('.site-header');
  const inner = header ? header.querySelector('.header-inner') : null;
  const menu = header ? header.querySelector('#site-menu') : null;
  const menuBtn = header ? header.querySelector('.menu-button') : null;
  const hasPopover = 'popover' in HTMLElement.prototype;

  let lastWideWidth = 0;

  function setWideState(wide) {
    if (!header || !menu) return;
    const wasOpen = hasPopover ? menu.matches(':popover-open') : !menu.hidden;

    header.classList.toggle('is-wide', wide);

    if (hasPopover) {
      if (wide) {
        menu.removeAttribute('popover');
      } else {
        menu.setAttribute('popover', 'auto');
        if (wasOpen && typeof menu.showPopover === 'function') {
          try {
            menu.showPopover();
          } catch {
            /* ignore if already open or detached */
          }
        }
      }
    } else if (menuBtn) {
      menu.hidden = !wide && !wasOpen;
      menuBtn.setAttribute('aria-expanded', String(!wide && wasOpen));
    }
  }

  function syncNavLayout() {
    if (!header || !inner || !menu) return;
    const currentWidth = header.getBoundingClientRect().width;
    const currentlyWide = header.classList.contains('is-wide');

    if (!currentlyWide && currentWidth <= lastWideWidth) {
      return;
    }

    header.classList.add('is-measuring');
    header.classList.add('is-wide');
    if (hasPopover) menu.removeAttribute('popover');
    menu.hidden = false;

    const fits = inner.scrollWidth <= inner.clientWidth + 1;
    if (fits) {
      lastWideWidth = 0;
    } else {
      lastWideWidth = currentWidth;
    }

    setWideState(fits);

    requestAnimationFrame(() => {
      header.classList.remove('is-measuring');
    });
  }

  if (header && inner && menu) {
    /* Legacy toggle fallback when Popover API is unavailable */
    if (!hasPopover && menuBtn) {
      menu.hidden = true;
      menuBtn.addEventListener('click', () => {
        if (header.classList.contains('is-wide')) return;
        const willOpen = menu.hidden;
        menu.hidden = !willOpen;
        menuBtn.setAttribute('aria-expanded', String(willOpen));
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !header.classList.contains('is-wide') && !menu.hidden) {
          menu.hidden = true;
          menuBtn.setAttribute('aria-expanded', 'false');
          menuBtn.focus();
        }
      });
    }

    /* Close collapsed popover after clicking an in-page anchor link */
    menu.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link || header.classList.contains('is-wide')) return;
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        if (hasPopover && typeof menu.hidePopover === 'function') {
          try {
            menu.hidePopover();
          } catch {
            /* already closed */
          }
        } else {
          menu.hidden = true;
          if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        }
      }
    });

    syncNavLayout();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(syncNavLayout);
      ro.observe(header);
      ro.observe(menu);
    } else {
      window.addEventListener('resize', syncNavLayout);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncNavLayout);
    }
  }

  /* 2. Copy button (Invoker Commands with click fallback + legacy clipboard fallback) */
  const timers = new WeakMap();
  let lastMessage = '';

  function legacyCopy(text) {
    const previousFocus = document.activeElement;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus({ preventScroll: true });
      }
    }
  }

  function report(button, ok) {
    const tip = button.nextElementSibling;
    if (!tip) return;
    clearTimeout(timers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');

    let message = ok ? 'Copied' : 'Copy failed';
    if (message === lastMessage) message += '\u00A0';
    lastMessage = message;

    tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    requestAnimationFrame(() => {
      tip.textContent = message;
    });

    timers.set(
      button,
      setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        tip.textContent = '';
      }, 2000)
    );
  }

  async function copyFromTarget(button, target) {
    if (!target) return;
    const text = target.matches('input, textarea') ? target.value : target.innerText.trim();
    if (!text) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      } else if (!legacyCopy(text)) {
        throw new Error('Clipboard unavailable');
      }
      report(button, true);
    } catch {
      if (legacyCopy(text)) {
        report(button, true);
      } else {
        report(button, false);
      }
    }
  }

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy') {
          copyFromTarget(event.source, event.target);
        }
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      copyFromTarget(button, target);
    });
  }

  /* 3. Print Summary trigger */
  document.querySelectorAll('[data-action="print"]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });
})();
