// アイコン一式（ホーム画面・PWA用）を logo-mark.svg から作る。
//   node ops/brand/make-icons.js assets/img/logo-mark.svg assets/img
// 書き出し後に python3 scripts/optimize-png.py assets/img/icon-*.png assets/img/apple-touch-icon.png
const { chromium } = require('playwright');
const fs = require('fs');
const svg = fs.readFileSync(process.argv[2], 'utf8');
const inner = svg.replace(/^[\s\S]*?<rect width="64" height="64" rx="16" fill="#0f766e"\/>/, '').replace(/<\/svg>\s*$/, '');
const any = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${s}" height="${s}"><rect width="64" height="64" rx="16" fill="#0f766e"/>${inner}</svg>`;
// maskable: 背景は全面、図形は中央の安全領域（直径80%）に収める
const mask = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${s}" height="${s}"><rect width="64" height="64" fill="#0f766e"/><g transform="translate(32 32) scale(0.9) translate(-32 -32)">${inner}</g></svg>`;
// iOS は自分で角を丸めるので、apple-touch-icon は角まで塗る（白い角が出ないように）
const sq = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${s}" height="${s}"><rect width="64" height="64" fill="#0f766e"/>${inner}</svg>`;
(async () => {
  const b = await chromium.launch();
  const out = process.argv[3];
  for (const [name, s, fn] of [['icon-192.png',192,any],['icon-512.png',512,any],['icon-maskable-512.png',512,mask],['apple-touch-icon.png',180,sq]]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<html><body style="margin:0;background:transparent">${fn(s)}</body></html>`);
    await p.screenshot({ path: out + '/' + name, omitBackground: true });
    await p.close();
    console.log('wrote', name);
  }
  await b.close();
})();
