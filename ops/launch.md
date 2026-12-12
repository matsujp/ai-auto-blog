# 販売開始の手順（プロンプト50）

決済の準備は済んでいる。残りは「特定商取引法に基づく表記」の情報だけ。情報が届いたら、この順に進めれば10分で販売を始められる。

## 準備済み（2026-12-12 改善ループ）
| もの | ID / URL | 状態 |
|---|---|---|
| Stripe 商品 | prod_VnRFUxyrhaM9mT（ひとり社長の仕事が速くなるプロンプト50） | 作成済み |
| Stripe 価格 | price_1UlqMz0vijlSSNLbnPTgL9xP（980円・税込・一回払い） | 作成済み |
| Stripe 決済リンク | plink_1UlqN80vijlSSNLbGKX90IPh → https://buy.stripe.com/5kQ5kvdzPg2OalVdmD04800 | **停止中（active=false）**。開いても購入できない |
| 特商法ページ | tokushoho.md（/tokushoho/） | `published: false`。サイトには出ていない |
| サイトの購入ボタン | `_config.yml` の product_url と tokushoho_ready が両方そろったときだけ表示 | 非表示 |

## けいさんに確認すること（本人しか決められない）
1. 販売事業者名（個人事業主なら本名。屋号を併記してよい）と運営統括責任者
2. 所在地・電話番号を載せるか、「請求があれば遅滞なく開示」とするか
3. 問い合わせ用メールアドレス（今の連絡先のままでよいか）

## 情報が届いたらやること
1. `_config.yml` の `seller:` を埋める。所在地・電話を開示請求方式にする場合は該当欄を「請求があれば遅滞なく開示します」にして `disclose_on_request: true`。
2. 購入者への受け渡しを用意する：
   - 商品PDFとコピペ用テキスト（Drive／プロジェクトの product/prompts50.pdf・prompts50_copy.txt）を Drive の非公開フォルダに置き、「リンクを知っている全員が閲覧可」の共有リンクを作る。**リンクはリポジトリ（公開）に書かない。** Stripe 側だけに置く。
   - 決済リンクの完了メッセージを更新する：
     ```
     curl -u "$STRIPE_API_KEY:" https://api.stripe.com/v1/payment_links/plink_1UlqN80vijlSSNLbGKX90IPh \
       --data-urlencode "after_completion[hosted_confirmation][custom_message]=ご購入ありがとうございます。PDF：<共有リンク> ／ テキスト版：<共有リンク>（このページをブックマークしてください。再送はお問い合わせメールへ）"
     ```
3. 決済リンクを有効にする：`curl -u "$STRIPE_API_KEY:" https://api.stripe.com/v1/payment_links/plink_1UlqN80vijlSSNLbGKX90IPh -d active=true`
4. `tokushoho.md` の `published: false` を `true` に、`_config.yml` の `tokushoho_ready: true` と `product_url: "https://buy.stripe.com/5kQ5kvdzPg2OalVdmD04800"` を入れて PR→マージ。
5. 公開後に確認：商品ページの購入ボタン → Stripe の決済画面が「980円」で開く、フッターに特商法表記が出る、/tokushoho/ に【確認待ち】が残っていない。商品ページに Product の構造化データ（価格980円・在庫あり）が自動で出ていること（`curl -s https://matsujp.github.io/jitan-lab/products/ | grep '"@type":"Product"'`）。価格を変えたら _layouts/product.html の price も直す。
6. 実行ログとダッシュボードの状態を「販売中」にする。Bluesky の商品告知は月曜 evening の枠で。

## 注意
- 価格表記は「980円（税込）」だけ。「通常1,480円」などの比較価格は使わない（二重価格表示）。
- 売上は Stripe API（charges / balance）で集計する。
