#!/usr/bin/env node
/*
 * 記事ごとのOGP画像（1200×630）を作る。SNSでシェアされたときやBlueskyのリンクカードに出る画像。
 *   node scripts/make-og.js           # 画像がない記事だけ作り、front matter に image: を追記
 *   node scripts/make-og.js --force   # 全記事を作り直す（デザインを変えたとき）
 * 固定ページ（リポジトリ直下の .md）は front matter に og_title: があるものだけ作る（タグは og_tag:）。画像名はファイル名。
 * 見た目は ops/brand/README.md の配色（ティール×アンバー、Noto Sans JP）に合わせている。
 * フォントは初回に GitHub の google/fonts から ~/.cache/jitan-lab-fonts に取得（OFL）。
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const FORCE = process.argv.includes('--force');
const FONT_DIR = path.join(os.homedir(), '.cache', 'jitan-lab-fonts');
const FONT = path.join(FONT_DIR, 'NotoSansJP-VF.ttf');
const FONT_URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosansjp/NotoSansJP%5Bwght%5D.ttf';

function get(url, dest) {
  return new Promise((res, rej) => {
    https.get(url, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return get(r.headers.location, dest).then(res, rej);
      if (r.statusCode !== 200) return rej(new Error(`${url}: ${r.statusCode}`));
      const f = fs.createWriteStream(dest); r.pipe(f); f.on('finish', () => f.close(res));
    }).on('error', rej);
  });
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const LOGO = fs.readFileSync(path.join(ROOT, 'assets/img/logo-mark.svg'), 'utf8');

function html(title, tag) {
  const [main, sub] = title.split(/[：:｜|]/, 2).map(s => s && s.trim());
  const n = main.length;
  const size = n <= 14 ? 78 : n <= 20 ? 70 : n <= 28 ? 62 : n <= 38 ? 54 : 48;
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
  @font-face{font-family:N;font-weight:100 900;src:url("file://${FONT}")}
  *{box-sizing:border-box;margin:0}
  html,body{width:1200px;height:630px;overflow:hidden}
  body{font-family:N,sans-serif;background:radial-gradient(circle at 92% 8%,rgba(251,191,36,.38),transparent 34%),linear-gradient(135deg,#0f766e,#134e4a);
    padding:40px;word-break:auto-phrase;line-break:strict;-webkit-font-smoothing:antialiased}
  .card{height:100%;background:#fff;border-radius:28px;padding:50px 60px 40px;display:flex;flex-direction:column;box-shadow:0 20px 50px rgba(0,0,0,.25)}
  .tag{align-self:flex-start;background:#ecfdf9;color:#0f766e;font-weight:700;font-size:26px;padding:6px 20px;border-radius:999px}
  .t{margin-top:auto;font-weight:900;font-size:${size}px;line-height:1.38;color:#1f2937;letter-spacing:.01em}
  .s{margin-top:16px;font-weight:700;font-size:30px;line-height:1.5;color:#4b5563}
  .s::before{content:"";display:inline-block;width:34px;height:6px;border-radius:3px;background:#f59e0b;vertical-align:middle;margin-right:14px;transform:translateY(-3px)}
  .f{margin-top:auto;padding-top:24px;display:flex;align-items:center;gap:14px}
  .f svg{width:56px;height:56px}
  .name{font-weight:900;font-size:34px;color:#1f2937;letter-spacing:.06em}
  .tl{margin-left:auto;font-weight:700;font-size:22px;color:#0f766e}
  </style></head><body><div class="card">
  ${tag ? `<div class="tag">${esc(tag)}</div>` : ''}
  <div class="t">${esc(main)}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ''}
  <div class="f">${LOGO}<span class="name">時短ラボ</span><span class="tl">ひとり社長の仕事を、もっと速く。</span></div>
  </div></body></html>`;
}

(async () => {
  fs.mkdirSync(FONT_DIR, { recursive: true });
  if (!fs.existsSync(FONT) || fs.statSync(FONT).size < 1e6) await get(FONT_URL, FONT);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const tmp = path.join(os.tmpdir(), 'jitan-og.html');
  const dir = path.join(ROOT, '_posts');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => path.join(dir, f))
    .concat(fs.readdirSync(ROOT).filter(f => f.endsWith('.md')).sort().map(f => path.join(ROOT, f)));
  const val = (fm, key) => ((fm.match(new RegExp('^' + key + ':\\s*(.*)$', 'm')) || [])[1] || '').trim().replace(/^["']|["']$/g, '');
  for (const file of files) {
    const name = path.basename(file);
    const isPage = path.dirname(file) === ROOT;
    const src = fs.readFileSync(file, 'utf8');
    const m = src.match(/^---\n([\s\S]*?)\n---\n/);
    if (!m) continue;
    const fm = m[1];
    if (isPage && !val(fm, 'og_title')) continue;
    const title = isPage ? val(fm, 'og_title') : val(fm, 'title');
    const tag = isPage ? val(fm, 'og_tag') : (((fm.match(/^tags:\s*\[(.*)\]/m) || [])[1] || '').split(',')[0] || '').trim().replace(/^["']|["']$/g, '');
    const slug = name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    const rel = `/assets/og/${slug}.png`;
    const out = path.join(ROOT, rel);
    if (FORCE || !fs.existsSync(out)) {
      fs.writeFileSync(tmp, html(title, tag));
      await page.goto('file://' + tmp);
      const ok = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('900 40px N'); });
      if (!ok) throw new Error('font not loaded');
      await page.screenshot({ path: out });
      console.log('wrote', rel);
      // 画質そのままで軽くする（Pillow がなければ省略）
      try { execFileSync('python3', [path.join(ROOT, 'scripts', 'optimize-png.py'), out], { stdio: 'inherit' }); } catch (e) { console.warn('optimize-png skipped'); }
    }
    if (!/^image:/m.test(fm)) {
      fs.writeFileSync(file, src.replace(m[0], `---\n${fm}\nimage: ${rel}\n---\n`));
      console.log('image added to', name);
    }
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
