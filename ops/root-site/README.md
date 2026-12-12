# ドメイン直下の robots.txt（matsujp.github.io）

## なぜ必要か
検索エンジンが読む robots.txt は「ドメイン直下」の1つだけ（https://matsujp.github.io/robots.txt）。
時短ラボ・事務の道具箱の robots.txt はサブパス（/jitan-lab/robots.txt など）にあるため読まれず、
そこに書いたサイトマップの場所も伝わらない（2026-12-13 確認：ドメイン直下は 404）。
Search Console へはサイトマップを手動送信済みだが、Bing などほかの検索エンジンや、
Search Console でサイトマップの取得が止まったときの保険として、直下に robots.txt を置く。

## 手順（無料。リポジトリ作成は本人の承認後）
1. GitHub に公開リポジトリ `matsujp/matsujp.github.io` を作る（ユーザーサイト。Pages は main の / から自動公開）。
2. このフォルダの `robots.txt` をリポジトリ直下に置き、空の `.nojekyll` も置く。トップページ（index.html）は置かない（404のままでよい。置くなら両サイトのデザインガイドに合わせる）。
3. https://matsujp.github.io/robots.txt が表示されることを確認。
4. 新しいサイトを github.io に追加したら、Sitemap 行を1行足す。

## 注意
- ユーザーサイトを作っても、/jitan-lab/ や /jimu-toolbox/ のプロジェクトサイトはそのまま動く（パスが重ならない限り）。
- matsujp.github.io リポジトリに jitan-lab や jimu-toolbox という名前のフォルダを作らないこと（プロジェクトサイトと衝突する）。
