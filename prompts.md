---
layout: page
title: 仕事で使えるChatGPTプロンプト一覧（無料・コピペ用）
permalink: /prompts/
og_title: 仕事で使えるChatGPTプロンプト一覧：メール・議事録・見積をコピペで
og_tag: 無料・登録不要
description: "ひとり社長・個人事業主向け。メール返信・お断り・催促、議事録の要約、見積書の送付文、資料の骨子づくりなど、時短ラボの記事で無料公開しているプロンプト（AIへの指示文）の一覧。ChatGPT・Claude・Geminiにコピペで使えます。"
image: /assets/og/prompts.png
seo:
  type: CollectionPage
---
{%- comment -%}
記事の本文から自動で一覧を作る。拾う見出しは次の2つの型（朝タスクの記事の型と同じ）：
- h2「プロンプト1：〜」
- h2「すぐ使えるプロンプト◯つ」の下の h3
新しい記事を公開すれば、この一覧にも自動で載る。
{%- endcomment -%}
時短ラボの記事で無料公開しているプロンプト（AIへの指示文）を、記事ごとにまとめました。気になるものを選ぶと、記事の中のそのプロンプトへ移動します。どれもコピーして、[ ]の中を自分の仕事に合わせて書き換えるだけで使えます。

{%- assign total = 0 %}
{% for post in site.posts %}
{%- assign items = "" -%}
{%- assign chunks = post.content | split: '<h2 id="' -%}
{%- for chunk in chunks offset: 1 -%}
  {%- assign hid = chunk | split: '"' | first -%}
  {%- assign htext = chunk | split: '>' | slice: 1 | first | split: '</h2' | first | strip -%}
  {%- if htext contains '使えるプロンプト' -%}
    {%- assign subs = chunk | split: '<h3 id="' -%}
    {%- for sub in subs offset: 1 -%}
      {%- assign sid = sub | split: '"' | first -%}
      {%- assign stext = sub | split: '>' | slice: 1 | first | split: '</h3' | first | strip -%}
      {%- capture li %}<li><a href="{{ post.url | relative_url }}#{{ sid }}">{{ stext }}</a></li>{% endcapture -%}
      {%- assign items = items | append: li -%}
    {%- endfor -%}
  {%- elsif htext contains 'プロンプト' and htext contains '：' -%}
    {%- assign ptitle = htext | split: '：' | slice: 1, 9 | join: '：' -%}
    {%- capture li %}<li><a href="{{ post.url | relative_url }}#{{ hid }}">{{ ptitle }}</a></li>{% endcapture -%}
    {%- assign items = items | append: li -%}
  {%- endif -%}
{%- endfor -%}
{%- if items != "" %}
{%- assign n = items | split: '<li>' | size | minus: 1 -%}
{%- assign total = total | plus: n %}
<section class="prompt-group">
<h2 class="prompt-group-title"><a href="{{ post.url | relative_url }}">{{ post.title }}</a></h2>
<p class="prompt-group-meta"><span class="chip">{{ post.tags | first | default: "記事" }}</span>{{ post.date | date: "%Y年%-m月%-d日" }}・{{ n }}本</p>
<ul class="prompt-links">{{ items }}</ul>
</section>
{%- endif -%}
{% endfor %}

## プロンプト集の無料サンプル

有料のプロンプト集「{{ site.product_name }}」に収録している50本のうち、3本（支払い・納期の催促／文章の校正／よくある質問づくり）を商品ページで無料公開しています。

<ul class="prompt-links">
<li><a href="{{ '/products/#free-samples' | relative_url }}">無料サンプル3本を見る</a></li>
</ul>

{% include product-cta.html %}

{% if site.jimu_toolbox.live -%}
## 金額の計算は専用の道具で

見積書や請求書の送付文はプロンプトで下書きし、金額や税の計算は計算ツールで、と分けるとミスを防ぎやすくなります。姉妹サイト「{{ site.jimu_toolbox.name }}」では、請求書の作成と税の計算が登録なし・無料でできます。

<ul class="prompt-links">
<li><a href="{{ site.jimu_toolbox.url }}{{ site.jimu_toolbox.invoice_path }}">請求書・見積書を無料で作る</a></li>
<li><a href="{{ site.jimu_toolbox.url }}tools/withholding/">源泉徴収税を計算する</a></li>
</ul>
{%- endif %}

<small>※ 掲載しているプロンプトは {{ total }} 本です（記事の公開にあわせて自動で増えます）。各サービスの料金・機能は公式情報で確認してください。</small>
