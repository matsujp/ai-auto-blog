#!/usr/bin/env node
/*
 * note 有料記事B（事務台帳）の本文画像に、番号つきの説明を入れた版を作る。
 *   node scripts/make-og.js                 # 先に一度実行してフォントを取得（~/.cache/jitan-lab-fonts）
 *   node ops/note/make-body-images.js       # ops/note/img/note-body-*.png をすべて作る
 *   node ops/note/make-body-images.js gessha  # 記事C（月謝・生徒台帳）の分だけ作る
 * 元の画面画像は ops/note/img/body-daicho-*.png（事務の道具箱の画面をPNGにしたもの）。
 * 番号の位置（x, y）は元画像に対する割合（%）。画像を差し替えたら位置も見直す。
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const IMG = path.join(__dirname, 'img');
const FONT = path.join(os.homedir(), '.cache', 'jitan-lab-fonts', 'NotoSansJP-VF.ttf');
const LOGO = fs.readFileSync(path.join(ROOT, 'assets/img/logo-mark.svg'), 'utf8').replace('<svg', '<svg width="34" height="34"');
const b64 = p => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');

const W = 1280;

const items = {
  'note-body-daicho-invoice': {
    src: 'body-daicho-invoice.png',
    label: '請求台帳',
    title: '入力は白いセルだけ。あとは表が計算します',
    marks: [
      [31, 39, '発行日・取引先・件名・税抜金額を入れる（白いセル）'],
      [59, 39, '源泉徴収税を自動計算（例：96,000円 → 9,801円）'],
      [71.5, 39, '支払期日を取引先の締め日・支払日から自動表示'],
      [94.5, 39, '入金日を入れると「入金済」。期日を過ぎた未入金は赤く表示'],
    ],
  },
  'note-body-daicho-monthly': {
    src: 'body-daicho-monthly.png',
    label: '月次集計',
    title: '月ごとの売上・経費・未入金が、入力なしでまとまる',
    marks: [
      [12.5, 17.5, '請求台帳と経費帳から、月ごとに自動で集計'],
      [71.5, 17.5, '未入金の残りが月ごとにひと目でわかる'],
      [88.5, 17.5, '経費を勘定科目別に年間合計。確定申告の集計に使える'],
    ],
  },
  'note-body-daicho-chart': {
    src: 'body-daicho-chart.png',
    label: 'グラフ',
    title: '売上と経費の動きをグラフで確認',
    marks: [
      [84.5, 51, '売上（税抜）は紺、経費（税込）は赤で月別に表示'],
      [74.7, 28, '請求台帳と経費帳から自動で描画。グラフ用の入力は不要'],
    ],
  },
  'note-body-daicho-payment': {
    src: 'body-daicho-payment.png',
    label: '入金予定',
    title: 'いつ、いくら入るか。未入金も月ごとにわかる',
    marks: [
      [60, 21, '期日を過ぎた未入金の合計と件数を、表の上に表示'],
      [60, 33, '今月・来月の入金予定（未入金）もひと目で'],
      [77, 60, '支払期日の月ごとに入金済・未入金・期日超過を集計'],
      [3.5, 90, '年末の請求の入金も見えるよう、翌年3月まで表示'],
    ],
  },
  'note-body-daicho-kessan': {
    src: 'body-daicho-kessan.png',
    label: '決算書の転記',
    title: '確定申告の前に、決算書の科目順で1年分を確認',
    marks: [
      [26, 23, '1年分の売上を税込・税抜の両方で表示'],
      [26, 31.3, '源泉徴収税額の合計。届いた支払調書との確認に'],
      [26, 36.6, '経費の合計。下の科目別の表と一致するかも確認'],
      [17, 60, '青色申告決算書・収支内訳書の科目の順に年間の金額を表示'],
    ],
  },
  // note 有料記事C（月謝・生徒台帳）。元画像は jimu-toolbox の build_gessha.py の出力を LibreOffice で PDF→PNG にしたもの
  'note-body-gessha-payment': {
    src: 'body-gessha-payment.png',
    label: '月謝の入金',
    title: '受け取った金額を入れるだけ。未納は赤で見える',
    marks: [
      [21.3, 35, '期限を過ぎた未納の合計と件数を、表の上に表示'],
      [44, 77, '受け取り済みの月は緑。入会前・退会後の月は灰色'],
      [79, 80, '納入期限を過ぎても足りない月は赤く表示'],
      [93, 40, '生徒ごとの年間の月謝・入金・未納を自動で集計'],
    ],
  },
  'note-body-gessha-roster': {
    src: 'body-gessha-roster.png',
    label: '生徒名簿',
    title: 'コースを選ぶと、月謝が自動で入る',
    marks: [
      [24.5, 35, 'コースを選ぶと、登録した月謝が自動で入る'],
      [34.6, 35, '兄弟割など金額がちがう生徒は個別に設定'],
      [52.5, 35, '退会日を入れると「退会」になり、その後の月は対象外'],
    ],
  },
  'note-body-gessha-monthly': {
    src: 'body-gessha-monthly.png',
    label: '月次集計',
    title: '教室の1年が、入力なしでまとまる',
    marks: [
      [21, 24.5, '月ごとの在籍人数と月謝の予定額を自動で集計'],
      [63, 24.5, '期限を過ぎた未納を月ごとに表示'],
      [21, 96.5, '年間合計で1年分の入金を確認。確定申告の前にも'],
    ],
  },
  'note-body-gessha-student': {
    src: 'body-gessha-student.png',
    label: '生徒別',
    title: '生徒ごとの未納と振替の残りがすぐわかる',
    marks: [
      [56.8, 41.5, '生徒ごとの年間の月謝・入金・期限を過ぎた未納'],
      [94, 41.5, '振替・欠席の記録から、振替の残りを自動で数える'],
    ],
  },
};

const css = `@font-face{font-family:N;font-weight:100 900;src:url("file://${FONT}")}
*{box-sizing:border-box;margin:0}
body{font-family:N,sans-serif;word-break:auto-phrase;line-break:strict;-webkit-font-smoothing:antialiased;background:#ecfdf9;width:${W}px}
.wrap{padding:40px}
.head{display:flex;align-items:center;gap:16px}
.tag{background:#0f766e;color:#fff;font-weight:700;font-size:22px;border-radius:999px;padding:6px 18px}
.title{font-weight:900;font-size:34px;color:#1f2937;line-height:1.4}
.shot{position:relative;margin-top:26px;background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:14px;box-shadow:0 10px 28px rgba(15,118,110,.12)}
.shot img{display:block;width:100%;border-radius:6px}
.box{position:absolute;inset:14px}
.m{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;background:#f59e0b;color:#fff;font-weight:900;font-size:24px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px #fff,0 6px 14px rgba(0,0,0,.25)}
ol{list-style:none;padding:0;margin-top:26px;display:grid;gap:12px}
li{display:flex;align-items:center;gap:16px;background:#fff;border-radius:14px;padding:14px 20px;font-size:26px;font-weight:700;color:#1f2937;line-height:1.5}
li span{flex:none;width:40px;height:40px;border-radius:50%;background:#f59e0b;color:#fff;font-weight:900;font-size:22px;display:flex;align-items:center;justify-content:center}
.foot{display:flex;justify-content:space-between;align-items:center;margin-top:22px;color:#115e59;font-size:20px;font-weight:700}
.brand{display:flex;align-items:center;gap:10px;font-weight:900;font-size:24px;color:#115e59}
.brand svg{border-radius:8px}
`;

const num = i => String(i + 1);

(async () => {
  if (!fs.existsSync(FONT)) throw new Error('フォントがありません。先に node scripts/make-og.js を実行してください');
  const browser = await chromium.launch();
  const only = process.argv[2]; // 例：node ops/note/make-body-images.js gessha（名前にこの文字を含む画像だけ作る）
  for (const [name, it] of Object.entries(items)) {
    if (only && !name.includes(only)) continue;
    const body = `<div class="wrap">
      <div class="head"><span class="tag">${it.label}</span><span class="title">${it.title}</span></div>
      <div class="shot"><img src="${b64(path.join(IMG, it.src))}"><div class="box">
        ${it.marks.map(([x, y], i) => `<div class="m" style="left:${x}%;top:${y}%">${num(i)}</div>`).join('')}
      </div></div>
      <ol>${it.marks.map(([, , t], i) => `<li><span>${num(i)}</span>${t}</li>`).join('')}</ol>
      <div class="foot"><span>※表示の金額はサンプルです</span><span class="brand">${LOGO}時短ラボ</span></div>
    </div>`;
    const page = await browser.newPage({ viewport: { width: W, height: 400 } });
    const tmp = path.join(os.tmpdir(), `${name}.html`);
    fs.writeFileSync(tmp, `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await page.goto('file://' + tmp);
    const ok = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('900 40px N'); });
    if (!ok) throw new Error('font not loaded');
    await page.screenshot({ path: path.join(IMG, name + '.png'), fullPage: true });
    console.log('wrote', `ops/note/img/${name}.png`);
    await page.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
