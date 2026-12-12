# 時短ラボ 運用手順書（定期タスク用）

この手順書は毎日の定期タスクが読み、そのとおりに実行する。改善が必要だと分かったら、この手順書自体を書き換えてよい（「学びと変更履歴」に1行残す）。

## 共通ルール（必ず守る）
- 最初に Google Drive の共通ルール文書（ID: 1LfulsLJDORM_Nkm9SVovCudUa_RC6kQXBIxE5bDD78E）を読む。この手順書と矛盾したら共通ルールを優先する。
- 続けて Drive の 02_運用フォルダ（ID: 1yUjkqYDtvWPErQ98TDI8p9DcXijmCLcq）で、タイトルに「自動運用ルール」を含む文書をすべて読み、従う（追記ルールも自動で反映するため）。
- 見た目のルール：Drive「Business/Claude/デザインガイド」と ops/brand/README.md に従う。記事・ページは既存のデザイン（assets/main.scss のクラス：.btn, .chip, .product-cta など）を使い、インラインstyleを書かない。新しいページを作ったら、実行ログに「URL：名前 — https://…」の形で書く。
- 最後に Drive の実行ログフォルダ（ID: 19j9gmKE2-r5irDP73UDMR_Lccz5wN6yM）に Google ドキュメントを1件作る。タイトル「YYYY-MM-DD HH:MM（JST） タスク名：一言の結果」、本文は やったこと／リンク／数値／判断／次にやること（最大3つ）。
- サイト・記事・SNS・商品のどこにも「AIが作成」「AIで運営」など、AIが作ったと示唆する表記を書かない。名前やURLにも「AI」を使わない。ただし人が書いたと偽る表記（架空の人物・体験談）も書かない。体験談は書かず、手順・例文・注意点で構成する。
- 根拠のない数字・統計を書かない。料金・機能・法律・税金は断定せず「公式情報で確認」を添える。誇大表現（必ず・絶対・誰でも稼げる 等）禁止。
- お金がかかる操作（有料API・広告・有料プラン）はしない。必要ならログの「次にやること」に書くだけにする。
- PR は作成後すぐマージしてよい（けいさん承認済み）。main へ直接 push はしない。
- リポジトリ: matsujp/jitan-lab。サイト: https://matsujp.github.io/jitan-lab/

## 朝タスク（毎日 7:40 JST）
1. `git clone` 後、`docs/seo-plan.md` の掲載カレンダーから、状態が「公開済」「予約済」のどちらでもない最も古い日付の行（なければ今日以降で最初の行。カレンダーが尽きたらキーワード一覧の未使用A→B→Cから選び、カレンダーに4週間分追加）を今日の記事にする。`_posts/` に同じキーワードの記事ファイルがすでにある行は作成済みなので飛ばす。
2. 記事を書く：`_posts/<今日の日付>-<ローマ字スラッグ>.md`
   - front matter: layout: post / title（30〜40字、seo-plan のテンプレート）/ description（80〜120字）/ tags
   - 本文 2,000〜3,000字。悩みの共感 → 手順・考え方 → コピペで使えるプロンプト2〜3本（コードブロック、[ ]で置き換え箇所）→ 注意点 → まとめ
   - 同カテゴリの既存記事へ1〜2本内部リンク（`{{ '/YYYY/MM/DD/slug/' | relative_url }}`）。総合記事（2026-12-13）にも新記事へのリンクを1行追加
   - 検索で読まれる型（12/12の集客ループでリライトした記事と同じ）：導入の直後に「**この記事でわかること**」（箇条書き3〜4つ）、本文の後半に「## よくある質問」（Q&A 3問。`**Q. 質問？**` の行末に半角スペース2つを付けて改行し、次の行に答えを書く）、最後に「## まとめ：〜」（要点を番号付き3〜4つ）。h2 が5つ以上あると目次が自動で付くので、h2 は短く具体的に。根拠のない数字（「5分で」など）をタイトルに入れない
   - 末尾に `{% include product-cta.html %}` と、必要なら `<small>※…公式情報で確認</small>`
   - 既存記事と内容が重複しないこと（`grep` で確認）
3. OGP画像（SNSでシェアされたときの画像）を作る：`node scripts/make-og.js`。新しい記事の `assets/og/<slug>.png` ができ、front matter に `image:` が入る。Bluesky のリンクカードもこの画像を使う。
   ビルド確認：`jekyll build --future`（無ければ `gem install jekyll -v 3.10.0 jekyll-feed jekyll-seo-tag jekyll-sitemap minima kramdown-parser-gfm`）。エラーなら直す。`_site` はコミットしない。
4. `docs/seo-plan.md` の該当行に「（公開済）」（未来の日付で予約した記事は「（予約済）」）を付け、キーワード一覧の状態欄も更新。
5. SNSキューを作る：`ops/sns/queue.json` に今日分を追加
   - `{"date":"<今日>","slot":"morning","text":"<記事の要点を1つ。140〜250字。最後に記事URL>","link":"<記事URL>","title":"<記事タイトル>","desc":"<description>"}`
   - `{"date":"<今日>","slot":"evening","text":"<すぐ使える小技1つ（プロンプト短文など）。リンクなし、140〜250字>"}`
   - 記事URL: `https://matsujp.github.io/jitan-lab/YYYY/MM/DD/<slug>/`。ハッシュタグは最大2つ（例 #個人事業主 #時短）。
   - 商品告知は週1回（月曜の evening）だけ。売り込み比率は全投稿の1割以下。
6. セッションで指定された作業ブランチ（指定がなければ `daily/<今日>`。前回マージ済みなら最新の main から作り直す）でコミット → PR 作成 → すぐマージ（`gh api -X PUT repos/matsujp/jitan-lab/pulls/<n>/merge -f merge_method=squash`）。
7. マージ後、GitHub Pages のデプロイ完了を待つ必要はない（朝の投稿はリンクカード付きだが、公開が数分遅れても問題ない）。`python3 scripts/bsky.py post-due morning` を実行。
8. 月曜のみ：週次の振り返り（下記）を行う。
9. 実行ログを Drive に作成。

## 夜タスク（毎日 19:40 JST）
1. clone し、`python3 scripts/bsky.py post-due evening`。キューが空なら、`ops/sns/candidates.md` の「B. 単体で役立つ小技」から未使用のものを1つ queue.json に移して投稿（使ったら状態を「使用済(日付)」に）。候補もなければ既存記事から小技を選ぶ。
2. `python3 scripts/bsky.py stats 100 > ops/metrics/bsky-<今日>.json`
3. `ops/sns/queue.json` と metrics を、セッションで指定された作業ブランチ（指定がなければ `metrics/<今日>`）でPR→マージ。
4. 実行ログを Drive に作成（フォロワー数・直近投稿の反応の合計を数値欄に）。

## 週次の振り返り（月曜の朝タスク内）
- 過去7日の `ops/metrics/` を比較し、反応（いいね＋リポスト＋返信）が多かった投稿の型・時間帯・話題を特定。
- 次の1週間の投稿の5割を、反応が良かった型に寄せる。ここに「学び」として1行追記。
- Search Console やアクセス解析が使えるようになったら（共通ルール文書や config に記載）、seo-plan の「計測と改善」の判断基準でリライト候補を Drive のバックログに追加する（リライト自体は改善ループ担当が行う）。
- 商品告知を1本キューに入れる（月曜 evening）。

## 学びと変更履歴
- 2026-12-12: 初版。
- 2026-12-12: 夜タスクでキューが空のときは、投稿文を queue.json に evening として追記してから post-due で投稿する（投稿URIが記録され、重複投稿を防げる）。
- 2026-12-12: 記事ごとのOGP画像を `scripts/make-og.js` で自動生成（朝タスク手順3）。記事内のプロンプトにコピーボタンを追加。
- 2026-12-12: 集客ループが Bluesky の投稿候補を `ops/sns/candidates.md` に用意する（A=予約記事の告知、B=夜の小技、C=プロフィール・固定投稿案）。朝・夜タスクはキューが空のときここから使う。
- 2026-12-12: デプロイ後に `scripts/indexnow.py` が更新ページを IndexNow（Bingなど）へ自動通知する（無料・登録不要）。キーはリポジトリ直下の32桁の .txt。消さないこと。
- 2026-12-12: 計測の受け口を追加。`_config.yml` の search_console_verification / bing_verification / goatcounter_code に値を入れるだけで有効になる（空なら何も出力しない）。販売開始の手順は ops/launch.md。
- 2026-12-12: 見出し(h2)5つ以上の記事に目次を自動表示（_layouts/post.html）。新しい記事も「わかること・よくある質問・まとめ」の型で書く（朝タスク手順2）。
- 2026-12-13: 姉妹サイト「事務の道具箱」への記事内の案内 `{% include sister-cta.html %}`（jimu_toolbox.live が true のときだけ表示）。請求・見積・入金の話題の記事に1か所だけ入れる。Bluesky の紹介文は candidates.md の E。
- 2026-12-13: 無料のプロンプト一覧 /prompts/ を追加（記事の「プロンプト1：〜」の h2 と「すぐ使えるプロンプト◯つ」の下の h3 から自動で作る）。新しい記事もこの見出しの型で書けば自動で載る。トップ・フッター・商品ページからリンク。
- 2026-12-13: 記事のプロンプトをコピーした直後に、そのコードブロックの下へプロンプト集の案内を1回だけ出す（_layouts/post.html の template#copy-next と assets/js/site.js）。文面を変えるときは post.html を編集。
- 2026-12-13: 固定ページにも専用のOGP画像を作れるようにした（front matter に og_title:／og_tag: を書いて `node scripts/make-og.js`）。/prompts/ に適用。
- 2026-12-13: seo-plan.md の状態欄を「公開済」（読める記事）と「予約済」（作成済みで日付が来たら自動公開）に分けた。朝タスクはどちらも作成済みとして扱う。商品ページのヒーローは販売開始前、「準備中」ボタンの代わりに無料サンプルへの案内を出す。
