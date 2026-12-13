#!/usr/bin/env node
/*
 * 商品ページ（/products/）専用のOGP画像（1200×630）を作る。Bluesky などで商品ページを貼ったときに出る画像。
 *   node scripts/make-og.js            # 先に一度実行してフォントを取得しておく（~/.cache/jitan-lab-fonts）
 *   node scripts/make-og-product.js    # assets/og/products.png を作り直す
 * 表紙の画像は assets/img/product-cover.jpg（商品PDFの表紙）を使う。商品名・本数・価格を変えたら作り直す。
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const FONT = path.join(os.homedir(), '.cache', 'jitan-lab-fonts', 'NotoSansJP-VF.ttf');
const LOGO = fs.readFileSync(path.join(ROOT, 'assets/img/logo-mark.svg'), 'utf8');
const COVER = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(ROOT, 'assets/img/product-cover.jpg')).toString('base64');
const OUT = path.join(ROOT, 'assets/og/products.png');

const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
@font-face{font-family:N;font-weight:100 900;src:url("file://${FONT}")}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:N,sans-serif;background:radial-gradient(circle at 92% 8%,rgba(251,191,36,.38),transparent 34%),linear-gradient(135deg,#0f766e,#134e4a);
  padding:40px;word-break:auto-phrase;line-break:strict;-webkit-font-smoothing:antialiased}
.card{height:100%;background:#fff;border-radius:28px;padding:46px 0 40px 60px;display:flex;box-shadow:0 20px 50px rgba(0,0,0,.25);overflow:hidden;position:relative}
.l{flex:1;display:flex;flex-direction:column;padding-right:20px}
.tag{align-self:flex-start;background:#fef3c7;color:#92400e;font-weight:700;font-size:24px;padding:6px 20px;border-radius:999px}
.t{margin-top:26px;font-weight:900;font-size:54px;line-height:1.36;color:#1f2937}
.t em{font-style:normal;color:#0f766e}
.facts{margin-top:24px;display:flex;gap:12px;flex-wrap:wrap}
.facts span{border:2px solid #0f766e;color:#0f766e;font-weight:700;font-size:23px;padding:5px 16px;border-radius:12px}
.facts span.a{border-color:#f59e0b;background:#f59e0b;color:#fff}
.f{margin-top:auto;display:flex;align-items:center;gap:14px}
.f svg{width:52px;height:52px}
.name{font-weight:900;font-size:32px;color:#1f2937;letter-spacing:.06em}
.r{width:360px;position:relative}
.r img{position:absolute;width:330px;top:6px;left:12px;border-radius:10px;transform:rotate(4deg);box-shadow:0 18px 40px rgba(17,24,39,.35)}
</style></head><body><div class="card">
<div class="l">
  <div class="tag">コピペで使える業務プロンプト集</div>
  <div class="t">ひとり社長の仕事が<br><em>速くなる</em>プロンプト50</div>
  <div class="facts"><span>7分野・50本</span><span>PDF＋テキスト版</span><span class="a">無料サンプル3本</span></div>
  <div class="f">${LOGO}<span class="name">時短ラボ</span></div>
</div>
<div class="r"><img src="${COVER}" alt=""></div>
</div></body></html>`;

(async () => {
  if (!fs.existsSync(FONT)) throw new Error('フォントがありません。先に node scripts/make-og.js を実行してください');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const tmp = path.join(os.tmpdir(), 'jitan-og-product.html');
  fs.writeFileSync(tmp, html);
  await page.goto('file://' + tmp);
  const ok = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('900 40px N'); });
  if (!ok) throw new Error('font not loaded');
  await page.screenshot({ path: OUT });
  console.log('wrote', path.relative(ROOT, OUT));
  // 画質そのままで軽くする（Pillow がなければ省略）
  try { require('child_process').execFileSync('python3', [path.join(ROOT, 'scripts', 'optimize-png.py'), OUT], { stdio: 'inherit' }); } catch (e) { console.warn('optimize-png skipped'); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
