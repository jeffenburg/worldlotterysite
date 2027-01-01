#!/usr/bin/env python3
"""Read the site's Google Search Console data (read-only).

  python3 tools/search-console.py check
  python3 tools/search-console.py performance [--days 28] [--by query] [--filter page=/results/] [--limit 50]
  python3 tools/search-console.py compare     [--days 28] [--by page]  [--limit 50]
  python3 tools/search-console.py sitemaps
  python3 tools/search-console.py index       [--match /es/] [--limit 20] [--out index.csv]

--by takes one or more of: query, page, country, device, date (comma-separated).

Only works in a Claude cloud session: the Google key is a network secret on the
cloud environment, added to requests after they leave the machine. There is no
key here or in the environment variables. Standard library only.
"""
import argparse
import csv
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta

API = "https://searchconsole.googleapis.com"
SITE = "https://www.worldlotterysite.com/"
SITE_PATH = f"{API}/webmasters/v3/sites/{urllib.parse.quote(SITE, safe='')}"


class ApiError(Exception):
    pass


def call(url, body=None):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(url, data, {"Content-Type": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            text = error.read().decode(errors="replace")
            if error.code in (429, 500, 503) and attempt < 3:
                time.sleep(5 * 2**attempt)
                continue
            try:
                text = json.loads(text)["error"]["message"]
            except (ValueError, KeyError, TypeError):
                pass
            raise ApiError(f"HTTP {error.code}: {text.strip()[:500]}") from None
        except (urllib.error.URLError, TimeoutError) as error:
            if attempt == 3:
                raise ApiError(f"Could not reach Google: {error}") from None
            time.sleep(5)


def query(start, end, dimensions, filters=(), limit=None):
    """Rows for a date range, paged past Google's 25,000 a request."""
    rows = []
    while True:
        size = min(25000, limit - len(rows)) if limit else 25000
        body = {
            "startDate": str(start),
            "endDate": str(end),
            "dimensions": dimensions,
            "rowLimit": size,
            "startRow": len(rows),
        }
        if filters:
            body["dimensionFilterGroups"] = [{"filters": list(filters)}]
        page = call(f"{SITE_PATH}/searchAnalytics/query", body).get("rows", [])
        rows += page
        if len(page) < size or (limit and len(rows) >= limit):
            return rows


def last_day():
    """The newest day with final figures (Google runs two to three days behind)."""
    today = date.today()
    rows = query(today - timedelta(days=14), today, ["date"])
    if not rows:
        raise ApiError("Google has no search data for the last 14 days.")
    return date.fromisoformat(max(row["keys"][0] for row in rows))


def parse_filter(text):
    dimension, _, expression = text.partition("=")
    if not expression:
        raise argparse.ArgumentTypeError("use dimension=text, such as page=/results/")
    return {"dimension": dimension, "operator": "contains", "expression": expression}


def short(key):
    return key.replace(SITE, "/")


def check(args):
    sites = call(f"{API}/webmasters/v3/sites").get("siteEntry", [])
    for site in sites:
        print(site["siteUrl"], site["permissionLevel"])
    if SITE not in [site["siteUrl"] for site in sites]:
        raise ApiError(f"The key works, but has not been given access to {SITE} in Search Console.")


def performance(args):
    end = last_day()
    start = end - timedelta(days=args.days - 1)
    total = query(start, end, [], args.filter)
    print(f"{start} to {end}")
    if total:
        t = total[0]
        print(f"Total: {t['clicks']:.0f} clicks, {t['impressions']:.0f} impressions, "
              f"CTR {t['ctr']:.1%}, position {t['position']:.1f}")
    print("clicks\timpressions\tctr\tposition\t" + "\t".join(args.by))
    for row in query(start, end, args.by, args.filter, args.limit):
        print(f"{row['clicks']:.0f}\t{row['impressions']:.0f}\t{row['ctr']:.1%}\t"
              f"{row['position']:.1f}\t" + "\t".join(map(short, row["keys"])))


def compare(args):
    end = last_day()
    start = end - timedelta(days=args.days - 1)
    before_end = start - timedelta(days=1)
    before_start = before_end - timedelta(days=args.days - 1)
    now = {tuple(r["keys"]): r for r in query(start, end, args.by, args.filter)}
    before = {tuple(r["keys"]): r for r in query(before_start, before_end, args.by, args.filter)}
    print(f"{start} to {end}, against {before_start} to {before_end}")
    print("clicks\tbefore\timpressions\tbefore\tposition\tbefore\t" + "\t".join(args.by))

    def value(rows, key, name):
        return rows[key][name] if key in rows else 0

    def change(key):
        return tuple(abs(value(now, key, n) - value(before, key, n)) for n in ("clicks", "impressions"))

    def position(rows, key):
        return f"{rows[key]['position']:.1f}" if key in rows else "-"

    for key in sorted(now.keys() | before.keys(), key=change, reverse=True)[: args.limit]:
        cells = [f"{value(rows, key, name):.0f}" for name in ("clicks", "impressions") for rows in (now, before)]
        cells += [position(now, key), position(before, key)]
        print("\t".join(cells + [short(k) for k in key]))


def sitemaps(args):
    for item in call(f"{SITE_PATH}/sitemaps").get("sitemap", []):
        print(item["path"], "last read", item.get("lastDownloaded", "never"),
              "errors", item.get("errors", 0), "warnings", item.get("warnings", 0))


def sitemap_urls():
    request = urllib.request.Request(SITE + "sitemap.xml", headers={"User-Agent": "sitemap-check"})
    with urllib.request.urlopen(request, timeout=60) as response:
        root = ET.fromstring(response.read())
    space = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    return [loc.text.strip() for loc in root.findall(f"{space}url/{space}loc")]


def inspect(url):
    try:
        answer = call(f"{API}/v1/urlInspection/index:inspect", {"inspectionUrl": url, "siteUrl": SITE})
    except ApiError as error:
        return {"url": url, "status": f"CHECK FAILED: {error}"}
    result = answer["inspectionResult"].get("indexStatusResult", {})
    return {
        "url": url,
        "status": result.get("coverageState", "unknown"),
        "verdict": result.get("verdict", ""),
        "last_crawl": result.get("lastCrawlTime", ""),
        "google_canonical": result.get("googleCanonical", ""),
        "our_canonical": result.get("userCanonical", ""),
    }


def index(args):
    urls = [url for url in sitemap_urls() if args.match in url][: args.limit]
    # Google allows 2,000 checks a day and 600 a minute for one property.
    if len(urls) > 2000:
        raise ApiError(f"{len(urls)} addresses is over Google's 2,000 checks a day. Use --match or --limit.")
    with ThreadPoolExecutor(4) as pool:
        results = list(pool.map(inspect, urls))
    for status, count in Counter(r["status"] for r in results).most_common():
        print(f"{count}\t{status}")
    if args.out:
        fields = ["url", "status", "verdict", "last_crawl", "google_canonical", "our_canonical"]
        with open(args.out, "w", newline="") as file:
            writer = csv.DictWriter(file, fields)
            writer.writeheader()
            writer.writerows(results)
        print(f"Saved to {args.out}")
    else:
        for r in results:
            if r.get("verdict") != "PASS":
                print(f"{r['status']}\t{r.get('last_crawl', '')[:10]}\t{short(r['url'])}")
    if results and all(r["status"].startswith("CHECK FAILED") for r in results):
        raise ApiError("None of the checks worked.")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(required=True)
    for run, by in ((check, None), (performance, "query"), (compare, "page"), (sitemaps, None), (index, None)):
        command = commands.add_parser(run.__name__)
        command.set_defaults(run=run)
        if by:
            command.add_argument("--days", type=int, default=28)
            command.add_argument("--by", type=lambda text: text.split(","), default=[by])
            command.add_argument("--filter", type=parse_filter, action="append", default=[])
            command.add_argument("--limit", type=int, default=50)
        if run is index:
            command.add_argument("--match", default="")
            command.add_argument("--limit", type=int)
            command.add_argument("--out")
    args = parser.parse_args()
    try:
        args.run(args)
    except ApiError as error:
        sys.exit(str(error))


if __name__ == "__main__":
    main()
