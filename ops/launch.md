# 販売開始の手順（プロンプト50）

> **2026-12-15：中止。** Stripe アカウントは利用停止となり再開しないため、この手順（自サイトでの Stripe 決済）は使わない。販売は note に一本化。別の決済は、売上が出て独自ドメインと特商法表記を整えてから改めて検討する。

決済の準備は済んでいる。残りは「特定商取引法に基づく表記」の情報だけ。情報が届いたら、この順に進めれば10分で販売を始められる。

## 準備済み（2026-12-12 改善ループ）
| もの | ID / URL | 状態 |
|---|---|---|
| Stripe 商品 | prod_VnRFUxyrhaM9mT（ひとり社長の仕事が速くなるプロンプト50） | 作成済み |
| Stripe 価格 | price_1UlqMz0vijlSSNLbnPTgL9xP（980円・税込・一回払い） | 作成済み |
| Stripe 決済リンク | plink_1UlqN80vijlSSNLbGKX90IPh → https://buy.stripe.com/5kQ5kvdzPg2OalVdmD04800 | **停止中（active=false）**。開いても購入できない |
| 特商法ページ | tokushoho.md（/tokushoho/） | `published: false`。サイトには出ていない |
| 購入完了後の案内ページ | thanks.md（/thanks/）：受け取り方・再送の連絡先・使い始め方。noindex・サイトマップなし | `published: false`。サイトには出ていない |
| 商品PDF 第2版 | Drive ID 1YUTujQ00DkyOa526TVKyYF_QCEfLSB-t（A4・23ページ。全50本に使う場面とコツ） | 非公開（共有なし） |
| テキスト版 第2版 | Drive ID 1R9ie3OSDf5WzwO9uAOCv0KfN8czFX2FV（PDFと同じ使う場面・コツ、コピー範囲の目印、目次・付録つき。BOM付きUTF-8） | 非公開（共有なし） |
| Bluesky 告知文 | ops/sns/candidates.md の「D. 販売開始の告知」D1〜D3 | 販売開始待ち |
| サイトの購入ボタン | `_config.yml` の product_url と tokushoho_ready が両方そろったときだけ表示 | 非表示 |

## けいさんに確認すること（本人しか決められない）
1. 販売事業者名（個人事業主なら本名。屋号を併記してよい）と運営統括責任者
2. 所在地・電話番号を載せるか、「請求があれば遅滞なく開示」とするか
3. 問い合わせ用メールアドレス（今の連絡先のままでよいか）

## 情報が届いたらやること
1. `_config.yml` の `seller:` を埋める。所在地・電話を開示請求方式にする場合は該当欄を「請求があれば遅滞なく開示します」にして `disclose_on_request: true`。
2. 購入者への受け渡しを用意する：
   - 商品PDFとテキスト版（上の表の Drive ID の2ファイル。作り直すときはプロジェクトの product/src/build.py と build_txt.py。prompts50_copy.txt は原稿なので購入者には渡さない）を Drive の非公開フォルダに置き、「リンクを知っている全員が閲覧可」の共有リンクを作る。**リンクはリポジトリ（公開）に書かない。** Stripe 側だけに置く。
   - 決済リンクの完了メッセージを更新する：
     ```
     curl -u "$STRIPE_API_KEY:" https://api.stripe.com/v1/payment_links/plink_1UlqN80vijlSSNLbGKX90IPh \
       --data-urlencode "after_completion[hosted_confirmation][custom_message]=ご購入ありがとうございます。PDF：<共有リンク> ／ テキスト版：<共有リンク>（このページをブックマークしてください）。受け取り方・再送・使い始め方：https://matsujp.github.io/jitan-lab/thanks/"
     ```
3. 決済リンクを有効にする：`curl -u "$STRIPE_API_KEY:" https://api.stripe.com/v1/payment_links/plink_1UlqN80vijlSSNLbGKX90IPh -d active=true`
4. `tokushoho.md` と `thanks.md` の `published: false` を `true` に、`_config.yml` の `tokushoho_ready: true` と `product_url: "https://buy.stripe.com/5kQ5kvdzPg2OalVdmD04800"` を入れて PR→マージ。
5. 公開後に確認：商品ページの購入ボタン → Stripe の決済画面が「980円」で開く、フッターに特商法表記が出る、/tokushoho/ と /thanks/ に【確認待ち】が残っていない（/thanks/ の再送先メールは seller.email から出る）。商品ページに Product の構造化データ（価格980円・在庫あり）が自動で出ていること（`curl -s https://matsujp.github.io/jitan-lab/products/ | grep '"@type":"Product"'`）。価格を変えたら _layouts/product.html の price も直す。
6. 実行ログとダッシュボードの状態を「販売中」にする。Bluesky は candidates.md の D1 を当日の evening に、D2・D3 をその後の月曜 evening に queue.json へ入れる（状態を「使用済(日付)」に）。
7. はじめまして記事（_posts/2026-12-12-hajimemashite.md）の最後の段落を次に差し替える：
   > メール・資料・営業・SNS・経理・顧客対応・企画の7分野、50本の文例をまとめたプロンプト集を980円（税込）で販売しています。[収録内容から3本を無料サンプルとして公開]({{ '/products/#free-samples' | relative_url }})しているので、まずはそちらから試してみてください。

## 注意
- 価格表記は「980円（税込）」だけ。「通常1,480円」などの比較価格は使わない（二重価格表示）。
- 売上は Stripe API（charges / balance）で集計する。
