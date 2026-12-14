"""Pull public Steam data for one game into a folder: store details, SteamSpy tags/estimates, and reviews.

Usage:
  python steam_fetch.py "<game name or appid>" [--out DIR] [--reviews N] [--lang english|all]

Only reads public endpoints (store.steampowered.com, steamspy.com). No API key, no cookies.
Writes: details.json, steamspy.json, reviews.jsonl, summary.md
"""
import argparse
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

UA = {"User-Agent": "steam-study/1.0 (research script)"}


def get_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def resolve_appid(query):
    if query.isdigit():
        return int(query), None
    url = "https://store.steampowered.com/api/storesearch/?" + urllib.parse.urlencode(
        {"term": query, "cc": "us", "l": "english"})
    items = get_json(url).get("items", [])
    if not items:
        raise SystemExit(f"No Steam match for {query!r}")
    for it in items:
        print(f"  match: {it['id']}  {it['name']}")
    return int(items[0]["id"]), items[0]["name"]


def fetch_reviews(appid, limit, lang):
    out, cursor, seen = [], "*", set()
    while len(out) < limit:
        q = urllib.parse.urlencode({
            "json": 1, "filter": "recent", "language": lang, "purchase_type": "all",
            "num_per_page": 100, "cursor": cursor})
        data = get_json(f"https://store.steampowered.com/appreviews/{appid}?{q}")
        batch = data.get("reviews", [])
        if not batch or data.get("cursor") in seen:
            return out, data.get("query_summary", {})
        seen.add(data.get("cursor"))
        cursor = data["cursor"]
        out.extend(batch)
        time.sleep(1.0)
    return out[:limit], {}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("game")
    ap.add_argument("--out", default=None)
    ap.add_argument("--reviews", type=int, default=500)
    ap.add_argument("--lang", default="english")
    a = ap.parse_args()

    appid, name = resolve_appid(a.game)
    out = Path(a.out or f"steam_{appid}")
    out.mkdir(parents=True, exist_ok=True)

    det = get_json(f"https://store.steampowered.com/api/appdetails?appids={appid}&cc=us&l=english")
    det = det.get(str(appid), {}).get("data", {})
    (out / "details.json").write_text(json.dumps(det, indent=1), encoding="utf-8")
    name = det.get("name", name)

    try:
        spy = get_json(f"https://steamspy.com/api.php?request=appdetails&appid={appid}")
    except Exception as e:  # SteamSpy is often slow or down; not fatal
        spy = {"error": str(e)}
    (out / "steamspy.json").write_text(json.dumps(spy, indent=1), encoding="utf-8")

    try:
        summ = get_json(f"https://store.steampowered.com/appreviews/{appid}?json=1&filter=all&language=all&num_per_page=1&purchase_type=all").get("query_summary", {})
    except Exception as e:
        summ = {"error": str(e)}
    try:
        reviews, _ = fetch_reviews(appid, a.reviews, a.lang)
    except Exception as e:  # Steam sometimes 302-redirects appreviews to the store home page
        print(f"  reviews unavailable ({e.__class__.__name__}); use the browser fallback in SKILL.md")
        reviews = []
    with open(out / "reviews.jsonl", "w", encoding="utf-8") as f:
        for r in reviews:
            f.write(json.dumps({
                "up": r.get("voted_up"), "helpful": r.get("votes_up"),
                "hours": round(r.get("author", {}).get("playtime_forever", 0) / 60, 1),
                "hours_at_review": round(r.get("author", {}).get("playtime_at_review", 0) / 60, 1),
                "date": time.strftime("%Y-%m-%d", time.gmtime(r.get("timestamp_created", 0))),
                "lang": r.get("language"), "text": r.get("review", "")}, ensure_ascii=False) + "\n")

    pos = sum(1 for r in reviews if r.get("voted_up"))
    tags = spy.get("tags") if isinstance(spy.get("tags"), dict) else {}
    top_tags = ", ".join(list(tags)[:15]) if tags else "n/a"
    lines = [
        f"# {name} (Steam {appid})", "",
        f"- Store: https://store.steampowered.com/app/{appid}",
        f"- Developer: {', '.join(det.get('developers', []) or ['?'])} | Publisher: {', '.join(det.get('publishers', []) or ['?'])}",
        f"- Release: {det.get('release_date', {}).get('date', '?')} | Price: {det.get('price_overview', {}).get('final_formatted', 'free/unknown')}",
        f"- All-language reviews: {summ.get('total_reviews', '?')} total, {summ.get('total_positive', '?')} positive ({summ.get('review_score_desc', '?')})",
        f"- Pulled {len(reviews)} recent {a.lang} reviews: {pos} up / {len(reviews) - pos} down",
        f"- SteamSpy owners estimate: {spy.get('owners', 'n/a')} | top tags: {top_tags}",
        f"- Genres: {', '.join(g['description'] for g in det.get('genres', []))}",
        "", "## Short description", "", det.get("short_description", ""), "",
    ]
    (out / "summary.md").write_text("\n".join(lines), encoding="utf-8")
    print("\n".join(lines))
    print(f"Saved to {out.resolve()}")


if __name__ == "__main__":
    main()
