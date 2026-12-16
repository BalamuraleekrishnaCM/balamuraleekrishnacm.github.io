#!/usr/bin/env python3
"""Report inaccessible public external links; distinguish missing from inconclusive."""
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit, urldefrag
from seo import ROOT, DOMAIN, Page

links = sorted({urldefrag(h)[0] for p in ROOT.glob("**/*.html") if not any(part.startswith(".") or part in ("node_modules","reports") for part in p.relative_to(ROOT).parts) and p.name not in ("family.html","memories.html","offline.html","404.html") and not any("noindex" in directive.lower() for directive in Page(p).meta.get("robots",[])) for h in Page(p).links if urlsplit(h).scheme in ("https","http") and urlsplit(h).netloc != urlsplit(DOMAIN).netloc})
def check(url):
    for method in ("HEAD","GET"):
        try:
            with urlopen(Request(url, method=method, headers={"User-Agent":"PortfolioLinkCheck/1.0"}),timeout=12) as response:
                return ("OK", response.status, url)
        except HTTPError as exc:
            if method == "HEAD": continue
            return ("MISSING" if exc.code in (404,410) else "REVIEW", exc.code,url)
        except (URLError,TimeoutError,OSError) as exc:
            return ("REVIEW",str(exc),url)
    return ("REVIEW","unknown",url)
with ThreadPoolExecutor(max_workers=6) as pool:
    results = list(pool.map(check,links))
for row in results: print(*row,sep=" | ")
print("External links:",len(results),"missing:",sum(r[0]=="MISSING" for r in results),"inconclusive:",sum(r[0]=="REVIEW" for r in results))
raise SystemExit(any(r[0]=="MISSING" for r in results))
