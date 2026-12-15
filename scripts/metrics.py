#!/usr/bin/env python3
"""販売の数字を1日1回まとめて記録する（標準ライブラリのみ・読み取り専用）。

  python3 scripts/metrics.py snapshot [--jimu PATH]   # ops/metrics/daily-<今日JST>.json を書く
  python3 scripts/metrics.py compare [DAYS]           # 直近の snapshot と DAYS 日前（既定7）を比べて差分を表示

取るもの（取れないものは null と理由を errors に残す。推測で埋めない）:
  - articles: _posts の公開済み／予約済みの本数（--jimu で無料ツールの解説・ツール数も）
  - bluesky : フォロワー・投稿数・直近20投稿の反応合計（env BLUESKY_APP_PASSWORD）
  - note    : 公開記事ごとの価格・スキ数（note の公開API。売上はnoteにログインしないと見えない）
  - stripe  : 今月の売上・件数（env STRIPE_API_KEY、GETのみ）
  - goatcounter: 前日の総PV・上位ページ・購入ボタンのクリック（env GOATCOUNTER_TOKEN。未設定なら null）
"""
import datetime, glob, json, os, re, subprocess, sys, urllib.error, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "ops", "metrics")
JST = datetime.timezone(datetime.timedelta(hours=9))
NOTE_ID = "jitanlab"
GC_SITE = "https://jitanlab.goatcounter.com"


def get(url, headers=None, auth=None):
    req = urllib.request.Request(url, headers={"User-Agent": "jitan-lab-metrics", **(headers or {})})
    if auth:
        import base64
        req.add_header("Authorization", "Basic " + base64.b64encode(auth.encode()).decode())
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def front_date(path):
    m = re.match(r"(\d{4}-\d{2}-\d{2})-", os.path.basename(path))
    return m.group(1) if m else None


def articles(today, jimu):
    posts = [front_date(p) for p in glob.glob(os.path.join(ROOT, "_posts", "*.md"))]
    out = {"published": sum(1 for d in posts if d and d <= today),
           "scheduled": sum(1 for d in posts if d and d > today)}
    if jimu and os.path.isdir(jimu):
        out["tool_guides"] = len(glob.glob(os.path.join(jimu, "_guides", "*.md")))
        out["tools"] = len([d for d in glob.glob(os.path.join(jimu, "tools", "*")) if os.path.isdir(d)])
    return out


def bluesky():
    r = subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "bsky.py"), "stats", "20"],
                       capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip()[:200] or "bsky stats failed")
    d = json.loads(r.stdout)
    rec = d.get("recent", [])
    return {"followers": d.get("followers"), "posts": d.get("posts"),
            "recent20_reactions": sum(p.get("likes", 0) + p.get("reposts", 0) + p.get("replies", 0) + p.get("quotes", 0) for p in rec)}


def note():
    d = get(f"https://note.com/api/v2/creators/{NOTE_ID}/contents?kind=note&page=1")
    items = [{"title": c.get("name"), "url": c.get("noteUrl"), "price": c.get("price") or 0,
              "likes": c.get("likeCount", 0), "published": (c.get("publishAt") or "")[:10]}
             for c in d["data"]["contents"]]
    return {"articles": items, "paid_articles": sum(1 for i in items if i["price"]),
            "likes_total": sum(i["likes"] for i in items),
            "sales": None, "sales_note": "note の売上はログインが必要。けいさんの週次報告か売上管理画面の値を手で入れる"}


def stripe(now):
    key = os.environ.get("STRIPE_API_KEY")
    if not key:
        return None
    start = int(datetime.datetime(now.year, now.month, 1, tzinfo=JST).timestamp())
    q = urllib.parse.urlencode({"limit": 100, "created[gte]": start})
    d = get(f"https://api.stripe.com/v1/charges?{q}", auth=key + ":")
    ok = [c for c in d.get("data", []) if c.get("paid") and not c.get("refunded")]
    return {"month_sales_jpy": sum(c.get("amount", 0) for c in ok), "month_count": len(ok)}


def goatcounter(day):
    tok = os.environ.get("GOATCOUNTER_TOKEN")
    if not tok:
        return None
    h = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}
    q = urllib.parse.urlencode({"start": day + "T00:00:00Z", "end": day + "T23:59:59Z", "limit": 100})
    total = get(f"{GC_SITE}/api/v0/stats/total?{q}", headers=h)
    hits = get(f"{GC_SITE}/api/v0/stats/hits?{q}", headers=h).get("hits", [])
    pages = [{"path": x.get("path"), "count": x.get("count")} for x in hits if not x.get("event")]
    events = [{"name": x.get("path"), "count": x.get("count")} for x in hits if x.get("event")]
    return {"day": day, "pageviews": total.get("total"), "events_total": total.get("total_events"),
            "top_pages": sorted(pages, key=lambda x: -(x["count"] or 0))[:15],
            "clicks": sorted(events, key=lambda x: -(x["count"] or 0))}


def snapshot(jimu=None):
    now = datetime.datetime.now(JST)
    today = now.strftime("%Y-%m-%d")
    yesterday = (now - datetime.timedelta(days=1)).strftime("%Y-%m-%d")
    snap = {"date": today, "taken_at": now.isoformat(timespec="minutes"), "errors": {}}
    for name, fn in [("articles", lambda: articles(today, jimu)), ("bluesky", bluesky), ("note", note),
                     ("stripe", lambda: stripe(now)), ("goatcounter", lambda: goatcounter(yesterday))]:
        try:
            snap[name] = fn()
        except Exception as e:  # 取れないものは null。推測で埋めない
            snap[name] = None
            snap["errors"][name] = f"{type(e).__name__}: {str(e)[:160]}"
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f"daily-{today}.json")
    with open(path, "w") as f:
        json.dump(snap, f, ensure_ascii=False, indent=1)
    print(path)
    print(json.dumps(summary(snap), ensure_ascii=False))


def summary(s):
    g = s.get("goatcounter") or {}
    return {"date": s["date"],
            "pv_yesterday": g.get("pageviews"),
            "buy_clicks_yesterday": sum(c["count"] or 0 for c in g.get("clicks", []) if str(c["name"]).startswith("buy-")) if g else None,
            "bsky_followers": (s.get("bluesky") or {}).get("followers"),
            "bsky_reactions20": (s.get("bluesky") or {}).get("recent20_reactions"),
            "note_likes": (s.get("note") or {}).get("likes_total"),
            "stripe_month_jpy": (s.get("stripe") or {}).get("month_sales_jpy"),
            "articles_published": (s.get("articles") or {}).get("published")}


def compare(days=7):
    files = sorted(glob.glob(os.path.join(OUT, "daily-*.json")))
    if not files:
        sys.exit("snapshot がまだない")
    cur = json.load(open(files[-1]))
    target = (datetime.date.fromisoformat(cur["date"]) - datetime.timedelta(days=days)).isoformat()
    older = [f for f in files if os.path.basename(f)[6:16] <= target]
    base = json.load(open(older[-1])) if older else json.load(open(files[0]))
    a, b = summary(base), summary(cur)
    print(f"比較: {a['date']} → {b['date']}")
    for k in b:
        if k == "date":
            continue
        d = (b[k] - a[k]) if isinstance(a[k], (int, float)) and isinstance(b[k], (int, float)) else "—"
        print(f"  {k}: {a[k]} → {b[k]}（差 {d}）")
    # 7日分のPV・購入クリックの合計（GoatCounter が取れた日だけ）
    week = [json.load(open(f)) for f in files if base["date"] < os.path.basename(f)[6:16] <= cur["date"]]
    pv = [summary(w)["pv_yesterday"] for w in week if summary(w)["pv_yesterday"] is not None]
    bc = [summary(w)["buy_clicks_yesterday"] for w in week if summary(w)["buy_clicks_yesterday"] is not None]
    print(f"  期間のPV合計: {sum(pv) if pv else '未取得'}（{len(pv)}日分）／購入ボタンのクリック合計: {sum(bc) if bc else '未取得'}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "snapshot":
        jimu = a[a.index("--jimu") + 1] if "--jimu" in a else None
        snapshot(jimu)
    elif a[0] == "compare":
        compare(int(a[1]) if len(a) > 1 else 7)
    else:
        sys.exit(__doc__)
