#!/usr/bin/env python3
"""公開・更新したページを IndexNow（Bing など）に通知する。無料・登録不要。
GitHub Actions のデプロイ後に実行する（.github/workflows/pages.yml）。
  python3 scripts/indexnow.py push BEFORE_SHA AFTER_SHA   # push で変わった記事・ページだけ
  python3 scripts/indexnow.py schedule                    # 毎晩の再ビルド：今日公開になった記事とトップ
  python3 scripts/indexnow.py --dry-run ...               # 送らずに表示だけ
キーはリポジトリ直下の <32桁の16進>.txt（サイトの /jitan-lab/<key>.txt で公開される）。
"""
import datetime, glob, json, os, re, subprocess, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://matsujp.github.io/jitan-lab/"
HOST = "matsujp.github.io"
PAGES = {"index.md": "", "products.md": "products/", "about.md": "about/", "privacy.md": "privacy/"}
# 記事の公開に合わせて中身が変わるページ（毎晩の再ビルドでも通知する）
AUTO_PAGES = ["prompts/"]
JST = datetime.timezone(datetime.timedelta(hours=9))


def key():
    for p in glob.glob(os.path.join(ROOT, "*.txt")):
        name = os.path.basename(p)[:-4]
        if re.fullmatch(r"[0-9a-f]{32}", name):
            return name
    sys.exit("IndexNow key file not found")


def post_url(path):
    m = re.match(r"_posts/(\d{4})-(\d{2})-(\d{2})-(.+)\.md$", path)
    if m:
        y, mo, d, slug = m.groups()
        return f"{SITE}{y}/{mo}/{d}/{slug}/"
    if path in PAGES:
        return SITE + PAGES[path]
    # 直下のほかの .md ページは front matter の permalink から（未公開・非公開はサイトマップで除外される）
    if "/" not in path and path.endswith(".md") and os.path.exists(os.path.join(ROOT, path)):
        with open(os.path.join(ROOT, path), encoding="utf-8") as f:
            m = re.search(r"^permalink:\s*/?(\S*)", f.read(3000), re.M)
        if m:
            return SITE + m.group(1).strip("\"'")
    return None


def sitemap_urls():
    for i in range(6):  # デプロイ直後は反映が遅れることがある
        try:
            with urllib.request.urlopen(SITE + "sitemap.xml", timeout=20) as r:
                return set(re.findall(r"<loc>([^<]+)</loc>", r.read().decode()))
        except Exception as e:
            print("sitemap retry:", e)
            time.sleep(20)
    return set()


def main():
    a = [x for x in sys.argv[1:] if x != "--dry-run"]
    dry = "--dry-run" in sys.argv
    today = datetime.datetime.now(JST).strftime("%Y/%m/%d")
    urls = set()
    if a and a[0] == "push" and len(a) >= 3 and not re.fullmatch(r"0+", a[1]):
        out = subprocess.run(["git", "diff", "--name-only", a[1], a[2]], cwd=ROOT, capture_output=True, text=True).stdout
        urls = {u for u in (post_url(p) for p in out.split()) if u}
    elif a and a[0] == "schedule":
        urls = {SITE} | {SITE + x for x in AUTO_PAGES} | {u for u in (post_url(os.path.relpath(p, ROOT)) for p in glob.glob(os.path.join(ROOT, "_posts", "*.md"))) if u and today in u}
    live = sitemap_urls()
    urls = sorted(u for u in urls if u in live)  # 公開済み（サイトマップにある）ものだけ
    print("urls:", urls)
    if not urls or dry:
        return
    k = key()
    body = json.dumps({"host": HOST, "key": k, "keyLocation": f"{SITE}{k}.txt", "urlList": urls}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print("IndexNow:", r.status)
    except Exception as e:
        print("IndexNow error:", e)


if __name__ == "__main__":
    main()
