---
layout: page
title: 記事一覧：ひとり社長・個人事業主の時短ノウハウ
crumb: 記事一覧
permalink: /posts/
og_title: 記事一覧：メール・資料・見積・集客の時短ノウハウ
og_tag: すべての記事
description: "時短ラボのすべての記事を新しい順に並べた一覧です。メール返信、議事録・資料づくり、見積・請求などの事務、ChatGPT・Claude・Geminiの使い方を、ひとり社長・個人事業主向けにまとめています。"
image: /assets/og/posts.png
seo:
  type: CollectionPage
---
{%- comment -%}公開済みの記事を月ごとに新しい順で並べる。新しい記事を公開すれば自動で載る。{%- endcomment -%}
<p class="archive-lead">全{{ site.posts.size }}本の記事を新しい順に並べています。仕事の分類で探すときは下のカテゴリ、細かいキーワードで探すときは<a href="{{ '/tags/' | relative_url }}">タグ別の記事一覧</a>、コピペで使える文例だけを探すときは<a href="{{ '/prompts/' | relative_url }}">無料のプロンプト一覧</a>が便利です。</p>

{% include theme-nav.html %}

{%- assign months = site.posts | group_by_exp: "p", "p.date | date: '%Y-%m'" %}
{%- for m in months %}
{%- assign first = m.items | first %}
<section class="archive-month" aria-labelledby="m-{{ m.name }}">
  <h2 class="section-title" id="m-{{ m.name }}">{{ first.date | date: '%Y年' }}{{ first.date | date: '%-m' }}月<span class="archive-count">{{ m.items.size }}本</span></h2>
  <div class="post-grid">
    {%- for post in m.items -%}
    {% include post-card.html post=post %}
    {%- endfor -%}
  </div>
</section>
{%- endfor %}

{% include itemlist-ld.html posts=site.posts name="時短ラボの記事一覧" %}

{% include product-cta.html %}
