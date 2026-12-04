// Back everywhere (Dec 4): one ← button on every screen, and the phone's / browser's back closes what is open first.
// Order: the video / paper viewer → the edit form → the "move to" picker → an article → What's new → the page itself (back to the previous page, or home).
(function () {
  var h = document.documentElement, q = function (s) { return document.querySelector(s); };
  var HOME = /\/(index\.html)?$/.test(location.pathname);
  var LAYERS = [
    { on: function () { return q('.wnView.on'); }, close: function (e) { e.dispatchEvent(new MouseEvent('click', { bubbles: true })); } },
    { on: function () { return q('.wnForm.on'); }, close: function (e) { var c = e.querySelector('[data-c]'); if (c) c.click(); else e.classList.remove('on'); } },
    { on: function () { return q('.wnPick.on'); }, close: function (e) { e.classList.remove('on'); } },
    { on: function () { var m = document.getElementById('artm'); return m && !m.hidden ? m : null; }, close: function (e) { var x = e.querySelector('.artx'); if (x) x.click(); else e.hidden = true; } },
    { on: function () { return h.classList.contains('wnOpen') ? q('.wnPanel') : null; }, close: function (e) { var x = e.querySelector('.wnX'); if (x) x.click(); else h.classList.remove('wnOpen'); } }
  ];
  function top() { for (var i = 0; i < LAYERS.length; i++) { var e = LAYERS[i].on(); if (e) return { L: LAYERS[i], e: e }; } return null; }
  function goBack() {
    var t = top(); if (t) { t.L.close(t.e); return; }
    if (HOME) return;
    var same = document.referrer && document.referrer.indexOf(location.host) >= 0;
    if (same && history.length > 1) history.back(); else location.href = './';
  }
  var css = document.createElement('style');
  css.textContent = '.ubk{position:fixed;z-index:2147483000;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);left:50%;margin-left:-21px;width:42px;height:42px;border-radius:50%;border:1px solid #e0a030;background:#0b0b0dcc;color:#ffd83a;font:700 22px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px #000a;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(4px)}' +
    '.ubk[hidden]{display:none}.ubk:active{transform:scale(.94)}';
  document.head.appendChild(css);
  var b = document.createElement('button'); b.type = 'button'; b.className = 'ubk'; b.setAttribute('aria-label', 'Back');
  function paint() { var ar = h.lang === 'ar', tx = ar ? '→' : '←', hd = !!(HOME && !top()); if (b.textContent !== tx) { b.textContent = tx; b.title = ar ? 'رجوع' : 'Back'; } if (b.hidden !== hd) b.hidden = hd; }   // only touch what changed (the watchers below see every touch)
  b.onclick = goBack;
  // the phone's back: every layer that opens adds one step to the history, so back closes it instead of leaving the page
  var depth = 0;
  function sync() {
    var n = 0; for (var i = 0; i < LAYERS.length; i++) if (LAYERS[i].on()) n++;
    while (depth < n) { history.pushState({ ubk: depth + 1 }, ''); depth++; }
    if (n < depth) depth = n;   // closed by its own × : the extra step stays harmless (back then just moves through it)
    paint();
  }
  window.addEventListener('popstate', function () { var t = top(); if (t) { depth = Math.max(0, depth - 1); t.L.close(t.e); setTimeout(paint, 50); } });
  function start() { document.body.appendChild(b); paint(); new MutationObserver(function (m) { if (m.some(function (r) { return r.target !== b; })) sync(); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] }); new MutationObserver(sync).observe(h, { attributes: true, attributeFilter: ['lang', 'class'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
