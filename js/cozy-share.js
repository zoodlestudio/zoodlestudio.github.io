/* Zoodle Studio: "Rate Us" modal, "Share Us" (Web Share / clipboard) and toast.
 * Any element with data-cozy="rate" or data-cozy="share" is wired up by event delegation.
 * Share uses data-share-url when present, otherwise https://zoodle.studio.
 * Self-contained (styles injected here) so it also works on /play/, which doesn't load site.css. */
(function () {
  'use strict';
  var PLAY_URL = 'https://play.google.com/store/apps/details?id=com.zoodlestudio.cozyshelf';
  var EMAIL = 'zoodleestudio@gmail.com';
  var SITE_URL = 'https://zoodle.studio';
  var FONT = "'CzFredoka', 'Fredoka', 'Fredoka Fallback', 'Segoe UI', system-ui, -apple-system, sans-serif";

  var CSS = [
    "@font-face{font-family:'CzFredoka';font-weight:400 600;font-display:swap;src:url(/fonts/Fredoka-500Medium.ttf) format('truetype')}",
    "@font-face{font-family:'CzFredoka';font-weight:700;font-display:swap;src:url(/fonts/Fredoka-700Bold.ttf) format('truetype')}",
    '.cz-toast{position:fixed;left:50%;bottom:28px;z-index:2147483000;max-width:min(92vw,420px);padding:13px 22px;border-radius:999px;',
    'background:#142158;color:#fff;font:600 1rem/1.3 ' + FONT + ';text-align:center;box-shadow:0 0 0 3px #FACC15,0 14px 30px rgba(0,0,0,.35);',
    'opacity:0;transform:translate(-50%,16px);transition:opacity .25s ease,transform .25s ease;pointer-events:none}',
    '.cz-toast.is-on{opacity:1;transform:translate(-50%,0)}',
    '.cz-dialog{width:min(92vw,420px);padding:0;border:0;border-radius:28px;background:#FFF5DC;color:#3D2C1E;font-family:' + FONT + ';',
    'box-shadow:0 0 0 4px #FACC15,0 30px 60px rgba(10,18,60,.45);overflow:visible}',
    '.cz-dialog::backdrop{background:rgba(10,18,60,.6)}',
    '.cz-box{position:relative;padding:30px 26px 26px;text-align:center}',
    '.cz-x{position:absolute;top:10px;right:12px;width:38px;height:38px;border:0;border-radius:50%;background:transparent;color:#6B5138;font:700 1.5rem/1 ' + FONT + ';cursor:pointer}',
    '.cz-x:hover{background:rgba(107,81,56,.12)}',
    '.cz-zoodi{display:block;width:76px;height:76px;margin:-66px auto 10px;border-radius:30%;box-shadow:0 0 0 4px #FACC15,0 8px 18px rgba(0,0,0,.25);object-fit:cover;background:#243B94}',
    '.cz-box h2{margin:0 0 6px;font-size:1.45rem;line-height:1.15;color:#243B94}',
    '.cz-box p{margin:0 0 14px;color:#6B5138;font-size:1rem;line-height:1.45}',
    '.cz-stars{display:flex;justify-content:center;gap:4px;margin:6px 0 16px}',
    '.cz-star{width:48px;height:48px;padding:0;border:0;background:none;cursor:pointer;font-size:2.3rem;line-height:1;color:#E6D3A8;transition:transform .15s ease,color .15s ease}',
    '.cz-star.is-on{color:#FACC15;text-shadow:0 3px 0 #E0A800}',
    '.cz-star:hover{transform:scale(1.15)}',
    '.cz-star:focus-visible,.cz-btn:focus-visible,.cz-x:focus-visible,.cz-link:focus-visible{outline:3px solid #243B94;outline-offset:3px}',
    '.cz-panel[hidden]{display:none}',
    '.cz-box textarea{box-sizing:border-box;width:100%;min-height:96px;margin:0 0 14px;padding:12px 14px;border:2px solid #E6D3A8;border-radius:16px;background:#fff;color:#3D2C1E;font:500 1rem/1.4 ' + FONT + ';resize:vertical}',
    '.cz-box textarea:focus{outline:none;border-color:#243B94}',
    '.cz-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:12px 26px;border:0;border-radius:999px;cursor:pointer;',
    'font:700 1.05rem/1 ' + FONT + ';text-decoration:none;color:#fff;background:linear-gradient(#7BDD3A,#43B02A);box-shadow:0 5px 0 #2E8A1B,0 10px 18px rgba(46,138,27,.3)}',
    '.cz-btn:hover{filter:brightness(1.06)}',
    '.cz-btn:active{transform:translateY(3px);box-shadow:0 2px 0 #2E8A1B}',
    '.cz-link{display:inline-block;margin-top:14px;padding:4px;border:0;background:none;color:#243B94;font:600 .95rem/1.3 ' + FONT + ';text-decoration:underline;cursor:pointer}',
  ].join('');

  function injectStyles() {
    if (document.getElementById('cz-styles')) return;
    var s = document.createElement('style');
    s.id = 'cz-styles';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ── Toast ── */
  var toastEl, toastTimer;
  function toast(msg) {
    injectStyles();
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'cz-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }

  /* ── Share ── */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }
  function copyAndToast(url) {
    copyText(url).then(
      function () { toast('Link copied! Share Cozy Shelf with a friend 🐱'); },
      function () { toast('Copy this link to share: ' + url); }
    );
  }
  function share(url) {
    var mobile = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (mobile && navigator.share) {
      navigator.share({ title: 'Cozy Shelf by Zoodle Studio', text: 'Play Cozy Shelf, a cozy 3D shelf-sorting puzzle. Free in your browser!', url: url })
        .catch(function (err) { if (!err || err.name !== 'AbortError') copyAndToast(url); });
    } else {
      copyAndToast(url);
    }
  }

  /* ── Rate modal ── */
  var dialog, stars, rating = 0, lastFocus;
  var LABELS = ['', 'Not for me', 'Could be better', 'It’s okay', 'I like it', 'I love it!'];

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  }

  function buildDialog() {
    injectStyles();
    dialog = el('dialog', { 'class': 'cz-dialog', 'aria-labelledby': 'cz-title' });
    var box = el('div', { 'class': 'cz-box' });
    var close = el('button', { 'class': 'cz-x', type: 'button', 'aria-label': 'Close' }, '×');
    close.addEventListener('click', closeRate);
    var img = el('img', { 'class': 'cz-zoodi', src: '/img/zoodi.jpg', alt: '', width: '76', height: '76' });
    var h = el('h2', { id: 'cz-title' }, 'Enjoying Cozy Shelf?');
    var p = el('p', { id: 'cz-sub' }, 'Tap a star to tell us how we’re doing.');

    var row = el('div', { 'class': 'cz-stars', role: 'radiogroup', 'aria-label': 'Your rating' });
    stars = [];
    for (var i = 1; i <= 5; i++) {
      var b = el('button', { 'class': 'cz-star', type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': i + (i === 1 ? ' star: ' : ' stars: ') + LABELS[i], 'data-v': String(i) }, '★');
      b.addEventListener('click', function () { pick(+this.getAttribute('data-v')); });
      b.addEventListener('mouseenter', function () { paint(+this.getAttribute('data-v')); });
      b.addEventListener('keydown', onStarKey);
      stars.push(b);
      row.appendChild(b);
    }
    row.addEventListener('mouseleave', function () { paint(rating); });

    // 4–5 stars: invite a Google Play rating.
    var love = el('div', { 'class': 'cz-panel', id: 'cz-love', hidden: '' });
    love.appendChild(el('p', {}, 'Thank you! 💛 A quick rating on Google Play helps a tiny indie studio more than you know.'));
    var playBtn = el('a', { 'class': 'cz-btn', href: PLAY_URL, target: '_blank', rel: 'noopener' }, '⭐ Rate on Google Play');
    playBtn.addEventListener('click', function () { setTimeout(closeRate, 150); });
    love.appendChild(playBtn);
    var loveNote = el('button', { 'class': 'cz-link', type: 'button' }, 'Or send us a note instead');
    loveNote.addEventListener('click', function () { showPanel('fix'); });
    love.appendChild(el('br', {}));
    love.appendChild(loveNote);

    // 1–3 stars: quick improvement feedback by email (Google Play stays available too).
    var fix = el('div', { 'class': 'cz-panel', id: 'cz-fix', hidden: '' });
    fix.appendChild(el('p', {}, 'Sorry it wasn’t cozier! What should we improve? Zoodi reads every note.'));
    var ta = el('textarea', { id: 'cz-msg', 'aria-label': 'Your feedback', placeholder: 'Tell us what felt off, or what you’d love to see…', maxlength: '1500' });
    fix.appendChild(ta);
    var send = el('button', { 'class': 'cz-btn', type: 'button' }, '✉️ Send Feedback');
    send.addEventListener('click', function () {
      var subject = 'Cozy Shelf feedback (' + rating + '★)';
      var body = (ta.value.trim() || '(no message)') + '\n\n—\nRating: ' + rating + '/5\nPage: ' + location.href;
      location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      closeRate();
      toast('Thanks! Your email app should open now 💌');
    });
    fix.appendChild(send);
    fix.appendChild(el('br', {}));
    fix.appendChild(el('a', { 'class': 'cz-link', href: PLAY_URL, target: '_blank', rel: 'noopener' }, 'Rate on Google Play'));

    box.appendChild(close);
    box.appendChild(img);
    box.appendChild(h);
    box.appendChild(p);
    box.appendChild(row);
    box.appendChild(love);
    box.appendChild(fix);
    dialog.appendChild(box);
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeRate(); }); // backdrop click
    dialog.addEventListener('close', function () { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
    document.body.appendChild(dialog);
  }

  function paint(v) {
    stars.forEach(function (s, i) { s.classList.toggle('is-on', i < v); });
  }
  function showPanel(which) {
    document.getElementById('cz-love').hidden = which !== 'love';
    document.getElementById('cz-fix').hidden = which !== 'fix';
    if (which === 'fix') setTimeout(function () { document.getElementById('cz-msg').focus(); }, 30);
  }
  function pick(v) {
    rating = v;
    paint(v);
    stars.forEach(function (s, i) {
      s.setAttribute('aria-checked', String(i + 1 === v));
      s.tabIndex = i + 1 === v ? 0 : -1;
    });
    document.getElementById('cz-sub').textContent = LABELS[v];
    showPanel(v >= 4 ? 'love' : 'fix');
  }
  function onStarKey(e) {
    var v = +this.getAttribute('data-v');
    var next = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? Math.min(5, v + 1)
      : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? Math.max(1, v - 1) : 0;
    if (!next) return;
    e.preventDefault();
    pick(next);
    stars[next - 1].focus();
  }

  function openRate() {
    if (!dialog) buildDialog();
    lastFocus = document.activeElement;
    rating = 0;
    paint(0);
    stars.forEach(function (s, i) { s.setAttribute('aria-checked', 'false'); s.tabIndex = i === 0 ? 0 : -1; });
    document.getElementById('cz-sub').textContent = 'Tap a star to tell us how we’re doing.';
    document.getElementById('cz-msg').value = '';
    showPanel('none');
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    stars[0].focus();
  }
  function closeRate() {
    if (!dialog) return;
    if (dialog.close) dialog.close(); else dialog.removeAttribute('open');
  }

  /* ── Wiring ── */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-cozy]') : null;
    if (!t) return;
    var action = t.getAttribute('data-cozy');
    if (action === 'rate') { e.preventDefault(); openRate(); }
    else if (action === 'share') { e.preventDefault(); share(t.getAttribute('data-share-url') || SITE_URL); }
  });
})();
