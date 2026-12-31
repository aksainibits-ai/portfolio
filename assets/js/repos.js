(function () {
  'use strict';

  var rootEl = document.getElementById('repo-explorer');
  if (!rootEl) return;

  var tbody = document.getElementById('repo-tbody');
  var cardsEl = document.getElementById('repo-cards');
  var tableWrap = document.getElementById('repo-table-wrap');
  var emptyEl = document.getElementById('repo-empty');
  var countEl = document.getElementById('repo-count');
  var searchEl = document.getElementById('repo-search');
  var langSelect = document.getElementById('repo-lang');
  var sortSelect = document.getElementById('repo-sort');
  var syncBtn = document.getElementById('repo-sync-btn');
  var syncNote = document.getElementById('repo-sync-note');
  var langBar = document.getElementById('lang-bar');
  var langLegend = document.getElementById('lang-legend');
  var heroRepoCount = document.getElementById('hero-repo-count');

  var catBtns = rootEl.querySelectorAll('[data-cat]');
  var viewBtns = rootEl.querySelectorAll('[data-view]');

  var EXCLUDED_NAMES = { 'portfolio': true, 'updategreen': true };
  var LANG_COLORS = {
    'Python': 'var(--lang-py)',
    'Jupyter Notebook': 'var(--lang-nb)',
    'TypeScript': 'var(--lang-ts)',
    'JavaScript': '#f1e05a',
    'HTML': 'var(--lang-html)',
    'CSS': '#563d7c',
    'Other': 'var(--lang-other)'
  };

  var state = {
    repos: [],
    category: 'all',
    language: 'all',
    query: '',
    sort: 'updated',
    view: 'table'
  };

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] != null) node.setAttribute(k, attrs[k]);
      });
    }
    if (text != null) node.textContent = text;
    return node;
  }

  function safeHref(url) {
    if (!url || typeof url !== 'string') return '';
    if (url.indexOf('https://') === 0 || url.indexOf('./') === 0) return url;
    return '';
  }

  function guessCategory(r) {
    if (r.category) return r.category;
    if (r.fork) return 'forks';
    var blob = (r.name + ' ' + (r.description || '') + ' ' + (r.language || '')).toLowerCase();
    if (/rag|llm|nlp|ml|ai|forecast|news|model|neural|solar|chatbot|voice|data-science|vision|transformer/.test(blob)) return 'ai-ml';
    if (/notebook|jupyter/.test(blob)) return 'notebooks';
    if (/typescript|javascript|html|next|react|web|site|portfolio|django|api/.test(blob)) return 'fullstack';
    return 'ai-ml';
  }

  function renderLanguageSummary(repos) {
    if (!langBar || !langLegend) return;
    var counts = {};
    repos.forEach(function (r) {
      var l = r.language && r.language !== '—' ? r.language : 'Other';
      counts[l] = (counts[l] || 0) + 1;
    });
    var entries = Object.keys(counts).map(function (k) { return [k, counts[k]]; });
    entries.sort(function (a, b) {
      if (a[0] === 'Other') return 1;
      if (b[0] === 'Other') return -1;
      return b[1] - a[1];
    });

    langBar.textContent = '';
    langLegend.textContent = '';
    var total = repos.length || 1;
    entries.forEach(function (pair) {
      var name = pair[0], cnt = pair[1];
      var pct = Math.max(2, (cnt / total) * 100);
      var seg = el('span', { class: 'lang-seg', title: name + ': ' + cnt + ' repos' });
      seg.style.width = pct.toFixed(2) + '%';
      seg.style.background = LANG_COLORS[name] || 'var(--lang-other)';
      langBar.appendChild(seg);

      var item = el('span');
      var dot = el('span', { class: 'lang-dot' });
      dot.style.background = LANG_COLORS[name] || 'var(--lang-other)';
      item.appendChild(dot);
      item.appendChild(document.createTextNode(name + ' (' + cnt + ')'));
      langLegend.appendChild(item);
    });
  }

  function populateLanguageOptions(repos) {
    if (!langSelect) return;
    var prev = langSelect.value || 'all';
    var set = {};
    repos.forEach(function (r) {
      var l = r.language && r.language !== '—' ? r.language : 'Other';
      set[l] = true;
    });
    var langs = Object.keys(set).sort(function (a, b) {
      if (a === 'Other') return 1;
      if (b === 'Other') return -1;
      return a.localeCompare(b);
    });
    langSelect.textContent = '';
    langSelect.appendChild(el('option', { value: 'all' }, 'All languages'));
    langs.forEach(function (l) {
      langSelect.appendChild(el('option', { value: l }, l));
    });
    langSelect.value = set[prev] ? prev : 'all';
    state.language = langSelect.value;
  }

  function filteredRepos() {
    var q = state.query.trim().toLowerCase();
    var list = state.repos.filter(function (r) {
      var lang = r.language && r.language !== '—' ? r.language : 'Other';
      var cat = guessCategory(r);
      var matchCat = state.category === 'all' || cat === state.category;
      var matchLang = state.language === 'all' || lang === state.language;
      var hay = (r.name + ' ' + r.owner + ' ' + (r.description || '') + ' ' + lang + ' ' + r.type).toLowerCase();
      var matchQ = !q || hay.indexOf(q) !== -1;
      return matchCat && matchLang && matchQ;
    });

    list.sort(function (a, b) {
      if (state.sort === 'name') return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
      return (b.updated || '').localeCompare(a.updated || '');
    });
    return list;
  }

  function render() {
    var list = filteredRepos();
    if (countEl) {
      countEl.textContent = list.length + ' of ' + state.repos.length + ' repositories';
    }
    if (heroRepoCount) {
      heroRepoCount.textContent = state.repos.length;
    }

    if (emptyEl) emptyEl.hidden = list.length !== 0;

    if (tableWrap) tableWrap.hidden = state.view !== 'table' || list.length === 0;
    if (cardsEl) cardsEl.hidden = state.view !== 'grid' || list.length === 0;

    if (tbody) {
      tbody.textContent = '';
      list.forEach(function (r) {
        var tr = el('tr');

        var tdName = el('td', { class: 'repo-name-cell' });
        var label = r.owner === 'aksainibits-ai' ? r.owner + '/' + r.name : r.name;
        var u = safeHref(r.url);
        if (u) {
          tdName.appendChild(el('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, label));
        } else {
          tdName.textContent = label;
        }
        if (r.writeup || r.demo) {
          var sub = el('span', { class: 'repo-inline-links' });
          if (r.writeup && safeHref(r.writeup)) {
            sub.appendChild(el('a', { href: r.writeup }, 'Case study'));
          }
          if (r.writeup && r.demo) sub.appendChild(document.createTextNode(' · '));
          if (r.demo && safeHref(r.demo)) {
            sub.appendChild(el('a', { href: r.demo, target: '_blank', rel: 'noopener noreferrer' }, 'Live demo'));
          }
          tdName.appendChild(sub);
        }
        tr.appendChild(tdName);

        var tdType = el('td');
        tdType.appendChild(el('span', { class: 'repo-type-pill' + (r.type === 'Fork' ? ' fork' : '') }, r.type));
        tr.appendChild(tdType);

        tr.appendChild(el('td', { class: 'repo-lang-cell' }, r.language || 'Other'));
        tr.appendChild(el('td', { class: 'repo-date-cell' }, r.updated || '—'));
        tr.appendChild(el('td', { class: 'repo-desc-cell' }, r.description || 'Public repository on GitHub.'));
        tbody.appendChild(tr);
      });
    }

    if (cardsEl) {
      cardsEl.textContent = '';
      list.forEach(function (r) {
        var card = el('article', { class: 'repo-card' });
        var top = el('div', { class: 'repo-card-top' });
        var title = el('div', { class: 'repo-card-title' });
        var label = r.owner === 'aksainibits-ai' ? r.owner + '/' + r.name : r.name;
        var u = safeHref(r.url);
        if (u) title.appendChild(el('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, label));
        else title.textContent = label;
        top.appendChild(title);
        top.appendChild(el('span', { class: 'repo-type-pill' + (r.type === 'Fork' ? ' fork' : '') }, r.type));
        card.appendChild(top);

        card.appendChild(el('p', null, r.description || 'Public repository on GitHub.'));

        var meta = el('div', { class: 'repo-card-meta' });
        meta.appendChild(el('span', null, (r.language || 'Other') + ' · ' + (r.updated || '—')));
        var links = el('span');
        if (r.writeup && safeHref(r.writeup)) {
          links.appendChild(el('a', { href: r.writeup }, 'Case study'));
        }
        if (r.writeup && r.demo) links.appendChild(document.createTextNode(' · '));
        if (r.demo && safeHref(r.demo)) {
          links.appendChild(el('a', { href: r.demo, target: '_blank', rel: 'noopener noreferrer' }, 'Live'));
        }
        meta.appendChild(links);
        card.appendChild(meta);
        cardsEl.appendChild(card);
      });
    }
  }

  function mergeRepos(base, incoming) {
    var byKey = {};
    var out = [];
    base.forEach(function (r) {
      var k = (r.owner + '/' + r.name).toLowerCase();
      byKey[k] = r;
      out.push(r);
    });
    var added = 0;
    incoming.forEach(function (item) {
      if (!item || !item.name || !item.owner) return;
      var lowerName = item.name.toLowerCase();
      if (EXCLUDED_NAMES[lowerName]) return;
      var k = (item.owner.login + '/' + item.name).toLowerCase();
      if (byKey[k]) {
        byKey[k].updated = (item.pushed_at || item.updated_at || byKey[k].updated).slice(0, 10);
        if (!byKey[k].description && item.description) byKey[k].description = item.description.trim();
        return;
      }
      var rec = {
        name: item.name,
        owner: item.owner.login,
        url: item.html_url,
        demo: (item.homepage || '').trim(),
        type: item.fork ? 'Fork' : 'Original',
        language: item.language || 'Other',
        updated: (item.pushed_at || item.updated_at || '').slice(0, 10),
        description: (item.description || '').trim(),
        fork: Boolean(item.fork)
      };
      rec.category = guessCategory(rec);
      byKey[k] = rec;
      out.push(rec);
      added += 1;
    });
    return { repos: out, added: added };
  }

  function syncFromGitHub(manual) {
    if (!syncNote) return;
    var cacheKey = 'gh_repos_sync_v4';
    if (!manual) {
      try {
        var cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
        if (cached && Date.now() - cached.ts < 600000 && Array.isArray(cached.items)) {
          var m = mergeRepos(state.repos, cached.items);
          if (m.added > 0) {
            state.repos = m.repos;
            populateLanguageOptions(state.repos);
            renderLanguageSummary(state.repos);
            render();
            syncNote.textContent = 'Synced +' + m.added + ' new repo(s) from GitHub.';
          }
          return;
        }
      } catch (_) {}
    }

    if (manual) syncNote.textContent = 'Checking GitHub API…';
    Promise.all([
      fetch('https://api.github.com/users/Akash12740/repos?per_page=100&sort=updated').then(function (r) { return r.ok ? r.json() : []; }),
      fetch('https://api.github.com/users/aksainibits-ai/repos?per_page=100&sort=updated').then(function (r) { return r.ok ? r.json() : []; })
    ]).then(function (results) {
      var combined = [].concat(results[0] || [], results[1] || []);
      if (!combined.length) {
        if (manual) syncNote.textContent = 'GitHub API unavailable right now; showing verified snapshot.';
        return;
      }
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), items: combined }));
      } catch (_) {}
      var merged = mergeRepos(state.repos, combined);
      state.repos = merged.repos;
      populateLanguageOptions(state.repos);
      renderLanguageSummary(state.repos);
      render();
      if (manual) {
        syncNote.textContent = merged.added > 0
          ? 'Synced live: added ' + merged.added + ' new public repo(s).'
          : 'Up to date with GitHub (' + state.repos.length + ' public repos).';
      } else if (merged.added > 0) {
        syncNote.textContent = 'Live GitHub sync added ' + merged.added + ' new repo(s).';
      }
    }).catch(function () {
      if (manual) syncNote.textContent = 'Offline or rate-limited; showing verified snapshot.';
    });
  }

  // Bind controls
  catBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.category = btn.getAttribute('data-cat') || 'all';
      catBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      render();
    });
  });

  viewBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.view = btn.getAttribute('data-view') || 'table';
      viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      render();
    });
  });

  if (searchEl) {
    searchEl.addEventListener('input', function () {
      state.query = searchEl.value;
      render();
    });
  }

  if (langSelect) {
    langSelect.addEventListener('change', function () {
      state.language = langSelect.value;
      render();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value;
      render();
    });
  }

  if (syncBtn) {
    syncBtn.addEventListener('click', function () { syncFromGitHub(true); });
  }

  // Hydrate from local snapshot JSON (live GitHub API sync runs on explicit click)
  fetch('./data/repos.json')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!Array.isArray(data) || !data.length) return;
      state.repos = data;
      populateLanguageOptions(state.repos);
      renderLanguageSummary(state.repos);
      render();
    })
    .catch(function () {
      // Static HTML table remains visible
    });
})();
