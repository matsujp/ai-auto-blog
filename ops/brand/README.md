# ブランド素材（時短ラボ）
- 色: ティール #0f766e（濃 #115e59 / 淡 #ecfdf9）、アンバー #f59e0b（ハイライト #fbbf24）、文字 #1f2937
- フォント: Noto Sans JP（700/900を見出しに）
- ロゴ: logo-mark.svg（時計モチーフ）。サイト用は assets/img/
- Bluesky: avatar.jpg（800×800）、banner.jpg（1500×500）。固定投稿はプロフィール紹介。
- 画像の作り直し: og.html を編集し `node shot.js`（Playwright）で og-default.png / avatar.png / banner.png を出力
- 記事ごとのOGP画像: `node scripts/make-og.js`（未作成の記事だけ）／`--force` で全記事を作り直し。出力は assets/og/<slug>.png、記事の front matter に `image:` を追記。
- 商品ページのOGP画像: `node scripts/make-og-product.js`（先に make-og.js でフォントを取得）。出力は assets/og/products.png（表紙は assets/img/product-cover.jpg）。商品名・本数を変えたら作り直す。
- 全体のデザインガイド（他サイト・SNSにも適用）: Google Drive「Business/Claude/デザインガイド」
