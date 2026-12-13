---
layout: page
title: 記事一覧（テーマ別）
permalink: /posts/
og_title: 時短ラボの記事一覧：メール・資料・見積請求・集客をテーマ別に
og_tag: 記事一覧
description: "時短ラボの記事をテーマ別にまとめた一覧。メール返信・議事録の要約・見積書や請求書の送付文・SNS投稿など、ひとり社長・個人事業主がChatGPTやClaudeで仕事を速くするための記事を探せます。"
image: /assets/og/posts.png
---
{%- comment -%}
記事を _data/themes.yml のテーマに振り分けて表示する（記事の theme: が優先、なければ tags で判定。1記事は1テーマだけ）。
新しい記事を公開すれば自動で載る。テーマを足すときは _data/themes.yml を編集する。
{%- endcomment -%}
{%- assign done = "|" -%}
{%- assign sections = "" -%}
{%- assign nav = "" -%}
{%- for t in site.data.themes -%}
{%- assign cards = "" -%}
{%- assign n = 0 -%}
{%- for post in site.posts -%}
{%- capture key %}|{{ post.url }}|{% endcapture -%}
{%- if done contains key -%}{%- continue -%}{%- endif -%}
{%- assign hit = false -%}
{%- if post.theme -%}
{%- if post.theme == t.id -%}{%- assign hit = true -%}{%- endif -%}
{%- elsif t.id == "other" -%}
{%- assign hit = true -%}
{%- else -%}
{%- for tag in post.tags -%}{%- if t.tags contains tag -%}{%- assign hit = true -%}{%- break -%}{%- endif -%}{%- endfor -%}
{%- endif -%}
{%- if hit -%}
{%- capture card %}{% include post-card.html post=post %}{% endcapture -%}
{%- assign cards = cards | append: card -%}
{%- assign done = done | append: post.url | append: "|" -%}
{%- assign n = n | plus: 1 -%}
{%- endif -%}
{%- endfor -%}
{%- if n > 0 -%}
{%- capture nav_item %}<li><a href="#{{ t.id }}">{{ t.name }}<span class="theme-count">{{ n }}</span></a></li>{% endcapture -%}
{%- assign nav = nav | append: nav_item -%}
{%- capture sec %}<section class="theme-section" id="{{ t.id }}"><h2 class="theme-title">{{ t.name }}<span class="theme-count">{{ n }}本</span></h2><p class="theme-desc">{{ t.desc }}</p><div class="post-grid">{{ cards }}</div></section>{% endcapture -%}
{%- assign sections = sections | append: sec -%}
{%- endif -%}
{%- endfor %}

時短ラボの記事を、仕事のテーマごとにまとめました。どの記事にも、ChatGPT・Claude・Geminiにそのまま貼れるプロンプト（AIへの指示文）が入っています。プロンプトだけを探すときは[無料のプロンプト一覧]({{ '/prompts/' | relative_url }})が便利です。

<nav class="theme-nav" aria-label="テーマ"><ul>{{ nav }}</ul></nav>

<div class="theme-sections">{{ sections }}</div>

{% include product-cta.html %}

<small>※ 記事は公開日の新しい順です。新しい記事を公開すると自動で追加されます（全{{ site.posts.size }}本）。</small>
