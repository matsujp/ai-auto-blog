---
layout: page
title: カテゴリ・タグ別の記事一覧
crumb: カテゴリ・タグ一覧
permalink: /tags/
og_title: カテゴリ・タグで探す｜メール・事務・議事録・プロンプトの書き方
og_tag: カテゴリ・タグ
description: "時短ラボの記事を、メール・資料・見積と請求などのカテゴリと、議事録・催促・プロンプトの書き方などのタグ別にまとめた一覧です。ひとり社長・個人事業主の、いま困っている仕事から読みたい記事を探せます。"
image: /assets/og/tags.png
seo:
  type: CollectionPage
---
{%- comment -%}
タグ（記事の front matter の tags:）ごとに記事をまとめる。記事数の多いタグから順に並べる。
公開日前の記事は site.tags に入らないので、公開日が来ると自動でここに載る。
{%- endcomment -%}
{%- assign max = 0 -%}
{%- for tag in site.tags -%}{%- if tag[1].size > max -%}{%- assign max = tag[1].size -%}{%- endif -%}{%- endfor -%}
{%- assign sorted = site.tags | sort -%}
大きな分類で探すときはカテゴリ、もっと細かいキーワードで探すときはタグを選んでください。新しい順にすべて見るときは<a href="{{ '/posts/' | relative_url }}">記事一覧</a>へ。

{% include theme-nav.html %}

<p class="theme-nav-title">タグから探す</p>

<ul class="tag-cloud">
{%- for n in (1..max) reversed -%}{%- for tag in sorted -%}{%- if tag[1].size == n %}
<li><a href="#{{ tag[0] | slugify: 'raw' }}">{{ tag[0] }}<span class="tag-count">{{ n }}</span></a></li>
{%- endif -%}{%- endfor -%}{%- endfor %}
</ul>

{% for n in (1..max) reversed -%}{%- for tag in sorted -%}{%- if tag[1].size == n %}
<section class="tag-section" id="{{ tag[0] | slugify: 'raw' }}">
<h2 class="tag-title">{{ tag[0] }}<span class="tag-count">{{ n }}本</span></h2>
<ul class="prompt-links">
{%- for p in tag[1] %}
<li><a href="{{ p.url | relative_url }}"><span>{{ p.title }}<span class="tag-date">{{ p.date | date: "%Y年%-m月%-d日" }}</span></span></a></li>
{%- endfor %}
</ul>
</section>
{%- endif -%}{%- endfor -%}{%- endfor %}

<p class="hero-actions">
  <a class="btn btn-primary" href="{{ '/prompts/' | relative_url }}">無料のプロンプト一覧</a>
  <a class="btn btn-ghost" href="{{ '/products/' | relative_url }}">プロンプト集を見る</a>
</p>
