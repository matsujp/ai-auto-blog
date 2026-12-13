---
layout: page
title: このサイトについて
permalink: /about/
description: "時短ラボは、ひとり社長・個人事業主・フリーランス向けに、メール・資料・事務・集客の仕事を速くする実務ノウハウを、すぐ使える文例（プロンプト）つきで紹介するサイトです。"
---
「{{ site.title }}」は、ひとりで事業を回している社長・個人事業主・フリーランスの方に向けて、毎日の仕事を速く・ラクにする実務ノウハウを発信するサイトです。

メール、資料づくり、見積・請求などの事務、SNSや集客まで、ChatGPT・Claude・Geminiなどのツールを仕事でどう使えば時間を減らせるかを、すぐ使える文例（プロンプト）つきで紹介します。

内容の正確性には注意していますが、税金・法律・契約など重要な判断の際は、公式情報や専門家にもご確認ください。

## はじめての方へおすすめの記事

<ul class="prompt-links">
{% include post-link.html slug="ai-gyomu-kouritsuka-kojin-jigyonushi" li=true text="個人事業主のAI業務効率化：まず任せる5つの仕事と始め方" %}
{% include post-link.html slug="chatgpt-email-reply-prompts" li=true text="ChatGPTでメール返信を時短するプロンプト3選" %}
{% include post-link.html slug="claude-shigoto-tsukaikata" li=true text="Claudeの使い方：仕事での始め方と活用法" %}
{% include post-link.html slug="ai-gijiroku-youyaku-prompt" li=true text="AIで議事録を要約するプロンプト3選" %}
</ul>

すべての記事は[記事一覧]({{ '/' | relative_url }}#latest)から、記事で公開しているプロンプトは[無料のプロンプト一覧]({{ '/prompts/' | relative_url }})から探せます。更新は[Bluesky]({{ site.bluesky_url }})や[RSS（Feedlyで購読）]({% include feed-subscribe-url.html %}){:rel="noopener" target="_blank"}でも受け取れます。

{% if site.jimu_toolbox.live %}請求書・見積書の作成や、源泉徴収税・消費税の計算は、姉妹サイト「[{{ site.jimu_toolbox.name }}]({{ site.jimu_toolbox.url }})」で登録なし・無料で使えます。文面はAI、計算は専用の道具、と分けて使うのがおすすめです。

{% endif %}## プロンプト集について

よく使う仕事の型を7分野50本にまとめたプロンプト集もあります。収録内容から3本を無料サンプルとして公開しています。

{% include product-cta.html %}
