---
layout: page
title: ご購入ありがとうございます
permalink: /thanks/
description: "「ひとり社長の仕事が速くなるプロンプト50」をご購入いただいた方への、受け取り方と使い始め方のご案内です。"
# 購入者向けの案内ページ。検索結果やサイトマップには出さない
noindex: true
sitemap: false
# 販売開始まで公開しない（ops/launch.md の手順4で true にする）
published: false
---
「{{ site.product_name }}」をご購入いただき、ありがとうございます。このページでは、ファイルの受け取り方と使い始め方をご案内します。

## ファイルの受け取り方

決済が終わった直後の画面（Stripe の購入完了画面）に、次の2つのダウンロードリンクが表示されます。

1. **PDF版**：目次・使う場面・コツ付きで読みやすい版（A4・全23ページ）
2. **テキスト版**：50本のプロンプトをそのままコピーできる版

リンクはあとから開けるよう、**ファイルを端末に保存するか、完了画面をブックマーク**しておいてください。ご登録のメールアドレスには、Stripe から決済の領収メールが届きます。

## ダウンロードできない・リンクを閉じてしまったとき

次の内容をメールでお送りください。確認のうえ、ファイルを再送します。

- 宛先：{{ site.seller.email }}
- 件名：プロンプト50 再送希望
- 本文：ご購入時のメールアドレスと、購入日（領収メールの日付）

ファイルが開けない場合も同じ宛先へご連絡ください。返品・返金の取り扱いは[特定商取引法に基づく表記]({{ '/tokushoho/' | relative_url }})をご確認ください。

## 使い始め方（3ステップ）

1. **PDFの目次から、今日の仕事に近いものを選ぶ**：メール・資料・営業・SNS・経理・顧客対応・企画の7分野に分かれています。
2. **テキスト版から、そのプロンプトをコピーする**：PDFからのコピーは改行が崩れることがあるので、テキスト版がおすすめです。
3. **【 】の部分を書き換えて、ChatGPT・Claude・Geminiに貼り付ける**：結論や金額・日付は自分で決め、送る前に必ず読み直してください。

まずは毎日発生する「メール・連絡」の分野から1本試すと、使い方の感覚がつかみやすくなります。

## あわせて読みたい記事

<ul class="prompt-links">
{% include post-link.html slug="chatgpt-email-reply-prompts" li=true %}
{% include post-link.html slug="ai-gyomu-kouritsuka-kojin-jigyonushi" li=true %}
{% include post-link.html slug="seisei-ai-mitsumori-seikyu-jimu" li=true %}
</ul>

新しい記事とすぐ使える小技は、[Bluesky（@jitan-lab.bsky.social）]({{ site.bluesky_url }})でもお知らせしています。
