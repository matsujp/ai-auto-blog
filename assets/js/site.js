// 記事内のコードブロック（プロンプト）にコピーボタンを付ける
(function () {
  function copy(text, btn, label) {
    var done = function () { btn.textContent = 'コピーしました'; btn.classList.add('done'); setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 1800); };
    if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done); }
    else { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); done(); }
  }
  // 記事ページだけ：最初にコピーしたプロンプトの下に、プロンプト集の案内を1回だけ出す
  var tpl = document.getElementById('copy-next'), shown = false;
  function showNext(pre) {
    if (shown || !tpl) return; shown = true;
    var box = pre.closest('.highlighter-rouge') || pre;
    box.insertAdjacentElement('afterend', tpl.content.firstElementChild.cloneNode(true));
  }
  document.querySelectorAll('.post-content pre').forEach(function (pre) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'copy-btn'; b.textContent = 'コピー';
    b.addEventListener('click', function () { var c = pre.querySelector('code') || pre; copy(c.innerText.trim(), b, 'コピー'); showNext(pre); });
    pre.appendChild(b);
  });
})();

// ページ内リンクの行き先が折りたたみ（details）なら開いてから移動する（例：商品ページの「残り47本の一覧を見る」）
(function () {
  function openTarget(hash) {
    if (!hash || hash.length < 2) return;
    var el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openTarget(a.getAttribute('href'));
  });
  openTarget(location.hash);
})();
