(function () {
  'use strict';

  var STOP = {
    a:1, an:1, the:1, and:1, or:1, but:1, if:1, in:1, on:1, at:1, to:1, for:1,
    of:1, with:1, by:1, as:1, is:1, are:1, was:1, were:1, be:1, been:1, being:1,
    it:1, its:1, that:1, this:1, these:1, those:1, from:1, during:1, into:1,
    about:1, what:1, how:1, does:1, do:1, can:1, are:1, will:1, not:1, no:1,
    all:1, any:1, our:1, your:1, their:1, which:1, who:1, when:1, where:1, why:1
  };

  function simpleStem(w) {
    if (w.length > 6 && /ations?$/.test(w)) return w.replace(/ations?$/, 'at');
    if (w.length > 5 && /ments?$/.test(w)) return w.replace(/ments?$/, '');
    if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3).replace(/e$/, '');
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2).replace(/e$/, '');
    if (w.length > 4 && /s$/.test(w) && !/ss$/.test(w)) w = w.slice(0, -1);
    if (w.length > 4 && /e$/.test(w)) w = w.slice(0, -1);
    return w;
  }

  function tokenize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/https?:\/\/\S+|www\.\S+/g, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(function (t) { return t.length > 2 && !STOP[t]; })
      .map(simpleStem);
  }

  function toVec(tokens) {
    var v = {};
    tokens.forEach(function (t) { v[t] = (v[t] || 0) + 1; });
    return v;
  }

  function cosine(a, b) {
    var dot = 0, ma = 0, mb = 0;
    Object.keys(a).forEach(function (k) {
      ma += a[k] * a[k];
      if (b[k]) dot += a[k] * b[k];
    });
    Object.keys(b).forEach(function (k) { mb += b[k] * b[k]; });
    if (!ma || !mb) return 0;
    return dot / (Math.sqrt(ma) * Math.sqrt(mb));
  }

  function syncSliderCSS(slider) {
    slider.style.setProperty('--attr-min', slider.min || '0');
    slider.style.setProperty('--attr-max', slider.max || '0.8');
    slider.style.setProperty('--control-value', slider.value);
    slider.setAttribute('aria-valuetext', Number(slider.value).toFixed(2));
  }

  // =========================================================================
  // Demo 1: In-Browser RAG Similarity Gate Explorer (app.py sample corpus)
  // =========================================================================
  var ragDemo = document.querySelector('[data-demo="rag"]');
  if (ragDemo) {
    var corpus = [
      {
        doc_id: 'llm_safety_guide.txt',
        chunk: 0,
        text: 'Instruction fine-tuning aligns large language models with human intent and safety boundaries. To mitigate hallucinations during knowledge-intensive tasks, Retrieval-Augmented Generation (RAG) grounds model responses in retrieved vector database passages with explicit citation constraints and minimum cosine similarity thresholds.'
      },
      {
        doc_id: 'mlops_deployment.txt',
        chunk: 0,
        text: 'Containerizing embedding services with Docker and orchestrating inference workloads on Kubernetes ensures low-latency FAISS vector lookups and automated CI/CD evaluation via GitHub Actions.'
      }
    ].map(function (c) {
      c.vec = toVec(tokenize(c.text));
      return c;
    });

    var qInput = document.getElementById('rag-query');
    var slider = document.getElementById('rag-threshold');
    var thresholdVal = document.getElementById('rag-threshold-val');
    var resultsEl = document.getElementById('rag-results');
    var promptEl = document.getElementById('rag-prompt-out');
    var runBtn = document.getElementById('rag-run');

    function runRag() {
      var query = (qInput.value || '').trim();
      var minScore = parseFloat(slider.value) || 0;
      thresholdVal.textContent = minScore.toFixed(2);
      syncSliderCSS(slider);

      var qVec = toVec(tokenize(query));
      var scored = corpus.map(function (c) {
        return { doc_id: c.doc_id, chunk: c.chunk, text: c.text, score: cosine(qVec, c.vec) };
      }).sort(function (a, b) { return b.score - a.score; });

      resultsEl.textContent = '';
      var passed = [];
      scored.forEach(function (hit) {
        var ok = hit.score >= minScore && hit.score > 0;
        if (ok) passed.push(hit);

        var row = document.createElement('div');
        row.className = 'rag-hit ' + (ok ? 'pass' : 'drop');

        var top = document.createElement('div');
        top.className = 'rag-hit-top';
        var left = document.createElement('strong');
        left.textContent = '[' + hit.doc_id + ' | chunk ' + hit.chunk + ']';
        var right = document.createElement('span');
        right.textContent = 'score=' + hit.score.toFixed(3) + ' · ' + (ok ? 'PASS' : 'BELOW GATE');
        top.appendChild(left);
        top.appendChild(right);

        var barBg = document.createElement('div');
        barBg.className = 'rag-bar-bg';
        var barFill = document.createElement('div');
        barFill.className = 'rag-bar-fill';
        barFill.style.width = Math.min(100, hit.score * 165).toFixed(1) + '%';
        barBg.appendChild(barFill);

        var p = document.createElement('p');
        p.textContent = hit.text;

        row.appendChild(top);
        row.appendChild(barBg);
        row.appendChild(p);
        resultsEl.appendChild(row);
      });

      if (!passed.length) {
        promptEl.className = 'rag-prompt-out abstain';
        promptEl.textContent = 'INSUFFICIENT_CONTEXT: No relevant source passages exceeded min_score=' + minScore.toFixed(2) + '.';
      } else {
        promptEl.className = 'rag-prompt-out';
        var blocks = passed.map(function (c) {
          return '[' + c.doc_id + ' | chunk ' + c.chunk + ' | score=' + c.score.toFixed(3) + ']\n' + c.text;
        }).join('\n\n');
        promptEl.textContent =
          'System: Answer strictly using the verified context below. Cite [doc_id | chunk].\n\n' +
          'Context:\n' + blocks + '\n\nQuestion: ' + query + '\nGrounded Answer:';
      }
    }

    ragDemo.querySelectorAll('[data-preset-query]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        qInput.value = btn.getAttribute('data-preset-query');
        runRag();
      });
    });

    if (runBtn) runBtn.addEventListener('click', runRag);
    qInput.addEventListener('input', runRag);
    slider.addEventListener('input', runRag);
    runRag();
  }

  // =========================================================================
  // Demo 2: NLP TextPreprocessor Live Inspector (mirrors train.py rules)
  // =========================================================================
  var nlpDemo = document.querySelector('[data-demo="nlp"]');
  if (nlpDemo) {
    var nlpInput = document.getElementById('nlp-input');
    var stagesEl = document.getElementById('nlp-stages');

    function simpleLemma(w) {
      if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
      if (w.length > 4 && /ing$/.test(w)) return w.slice(0, -3);
      if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
      if (w.length > 4 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
      return w;
    }

    function runNlp() {
      var raw = nlpInput.value || '';
      var lower = raw.toLowerCase();
      var noUrlHtml = lower.replace(/https?:\/\/\S+|www\.\S+/g, '').replace(/<[^>]*>/g, '');
      var noPunctNum = noUrlHtml.replace(/[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/g, '').replace(/\d+/g, '');
      var kept = noPunctNum.split(/\s+/).filter(function (t) { return t.length > 2 && !STOP[t]; });
      var lemma = kept.map(simpleLemma);

      var steps = [
        { label: '1. Raw input', note: raw.trim() ? raw.trim().split(/\s+/).length + ' tokens' : '0 tokens', val: raw || '(empty)' },
        { label: '2. Lowercase + strip URLs / HTML', note: 'regex clean', val: noUrlHtml.trim() || '(empty)' },
        { label: '3. Strip punctuation & digits', note: 'str.translate + \\d+', val: noPunctNum.trim() || '(empty)' },
        { label: '4. Drop stopwords & len <= 2', note: kept.length + ' tokens kept', val: kept.join(' ') || '(empty)' },
        { label: '5. Normalized token output (approx.)', note: lemma.length + ' features', val: lemma.join(' ') || '(empty)' }
      ];

      stagesEl.textContent = '';
      steps.forEach(function (s) {
        var box = document.createElement('div');
        box.className = 'nlp-stage';
        var top = document.createElement('div');
        top.className = 'nlp-stage-label';
        var l = document.createElement('span');
        l.textContent = s.label;
        var r = document.createElement('span');
        r.textContent = s.note;
        top.appendChild(l);
        top.appendChild(r);
        var val = document.createElement('div');
        val.className = 'nlp-stage-val';
        val.textContent = s.val;
        box.appendChild(top);
        box.appendChild(val);
        stagesEl.appendChild(box);
      });
    }

    nlpDemo.querySelectorAll('[data-nlp-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        nlpInput.value = btn.getAttribute('data-nlp-preset');
        runNlp();
      });
    });

    nlpInput.addEventListener('input', runNlp);
    runNlp();
  }

  // =========================================================================
  // Demo 3: SmartHelioDS Detector Highlight Toggle
  // =========================================================================
  var solarDemo = document.querySelector('[data-demo="solar"]');
  if (solarDemo) {
    var btns = solarDemo.querySelectorAll('[data-detector]');
    var rows = solarDemo.querySelectorAll('[data-detector-row]');
    var bars = solarDemo.querySelectorAll('[data-detector-bar]');

    function selectDetector(id) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-detector') === id)); });
      rows.forEach(function (r) {
        r.classList.toggle('active-row', id !== 'all' && r.getAttribute('data-detector-row') === id);
      });
      bars.forEach(function (bar) {
        var active = id === 'all' || bar.getAttribute('data-detector-bar') === id;
        bar.style.opacity = active ? '1' : '0.32';
      });
    }

    btns.forEach(function (b) {
      b.addEventListener('click', function () { selectDetector(b.getAttribute('data-detector')); });
    });
  }
})();
