(function () {
  'use strict';

  // Repository table search & filter (works on statically rendered rows; zero network dependency)
  var tbody = document.getElementById('repo-tbody');
  var searchInput = document.getElementById('repo-search');
  var countEl = document.getElementById('repo-count');
  var emptyEl = document.getElementById('repo-empty');
  var filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  var activeFilter = 'all';

  function applyRepoFilter() {
    if (!tbody) return;
    var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var rows = tbody.querySelectorAll('tr');
    var shown = 0;

    rows.forEach(function (row) {
      var type = row.getAttribute('data-type') || '';
      var haystack = (row.getAttribute('data-search') || row.textContent || '').toLowerCase();
      var matchType = activeFilter === 'all' || type === activeFilter;
      var matchQuery = !q || haystack.indexOf(q) !== -1;
      var visible = matchType && matchQuery;
      row.hidden = !visible;
      if (visible) shown += 1;
    });

    if (countEl) {
      countEl.textContent = shown + ' / ' + rows.length + ' repos';
    }
    if (emptyEl) {
      emptyEl.hidden = shown !== 0;
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      applyRepoFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyRepoFilter);
  }
  applyRepoFilter();

  // Plain copy-to-clipboard buttons
  function fallbackCopy(text) {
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
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.copy-inline[data-copy]');
    if (!btn) return;
    var text = btn.getAttribute('data-copy');
    var status = btn.nextElementSibling;
    var done = function (ok) {
      if (!status) return;
      status.textContent = ok ? 'Copied' : 'Failed';
      status.classList.add('show');
      clearTimeout(btn._t);
      btn._t = setTimeout(function () {
        status.classList.remove('show');
        status.textContent = '';
      }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  });

  document.querySelectorAll('[data-print]').forEach(function (btn) {
    btn.addEventListener('click', function () { window.print(); });
  });
})();
