#!/usr/bin/env python3
"""Generate or validate discovery files and check static page metadata/internal links."""
import argparse
import json
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, urljoin, unquote
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "https://balamuraleekrishna.in"
INTENTIONAL_NOINDEX = {"family.html", "memories.html", "404.html", "offline.html"}
LANGUAGE_PAIRS = (
    ("index.html", "ml/index.html"),
    ("contact.html", "ml/contact.html"),
    ("recruiters.html", "ml/recruiters.html"),
)
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.meta, self.canonical, self.links, self.ids, self.images = {}, [], [], set(), []
        self.titles, self.h1, self.schemas, self.main = [], 0, [], 0
        self.alternates = []
        self.in_title = self.in_json = False
        self.buffer = ""
        self.lang = ""
        self.feed(path.read_text(encoding="utf-8"))
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"): self.ids.add(a["id"])
        if tag == "html": self.lang = a.get("lang", "")
        if tag == "main": self.main += 1
        if tag == "h1": self.h1 += 1
        if tag == "title": self.in_title = True; self.buffer = ""
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_json = True; self.buffer = ""
        if tag == "meta":
            key = a.get("name") or a.get("property")
            if key: self.meta.setdefault(key.lower(), []).append(a.get("content", ""))
        if tag == "link" and a.get("rel") == "canonical": self.canonical.append(a.get("href"))
        if tag == "link" and a.get("rel") == "alternate" and a.get("hreflang"):
            self.alternates.append((a["hreflang"], a.get("href")))
        if tag in ("a", "link") and a.get("href"): self.links.append(a["href"])
        if tag in ("img", "script", "source") and a.get("src"): self.links.append(a["src"])
        if tag == "img": self.images.append(a)
    def handle_data(self, data):
        if self.in_title or self.in_json: self.buffer += data
    def handle_endtag(self, tag):
        if tag == "title" and self.in_title:
            self.titles.append(self.buffer.strip()); self.in_title = False
        if tag == "script" and self.in_json:
            self.schemas.append(self.buffer); self.in_json = False

def canonical(path):
    rel = path.relative_to(ROOT).as_posix()
    return DOMAIN + ("/" + rel[:-len("index.html")] if rel.endswith("index.html") else "/" + rel)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true", help="Regenerate sitemap and robots files")
    args = parser.parse_args()
    files = sorted(p for p in ROOT.glob("**/*.html") if not any(x.startswith(".") or x in ("node_modules","reports") for x in p.relative_to(ROOT).parts) and not p.name.startswith("google") and p.name not in ("404.html", "offline.html"))
    pages = {p: Page(p) for p in files}
    errors, warnings, titles, descriptions, indexed = [], [], {}, {}, []
    for name in ("404.html", "offline.html"):
        path = ROOT / name
        page = Page(path)
        if page.canonical != [canonical(path)]:
            errors.append(f"{name}: canonical missing, duplicated or incorrect")
        if "noindex" not in ",".join(page.meta.get("robots", [])).lower():
            errors.append(f"{name}: utility page must remain noindex")
    for en, ml in LANGUAGE_PAIRS:
        expected = [("en", canonical(ROOT / en)), ("ml", canonical(ROOT / ml)),
                    ("x-default", canonical(ROOT / en))]
        for name in (en, ml):
            page = pages.get(ROOT / name)
            if not page or sorted(page.alternates) != sorted(expected):
                errors.append(f"{name}: missing or incorrect reciprocal hreflang alternates")
    for path, page in pages.items():
        name = path.relative_to(ROOT).as_posix()
        def require(ok, message):
            if not ok: errors.append(f"{name}: {message}")
        expected = canonical(path)
        require(page.canonical == [expected], "canonical missing, duplicated or incorrect")
        require(len(page.titles) == 1 and bool(page.titles[0]), "one nonempty title required")
        require(page.h1 == 1, "one H1 required")
        require(page.main == 1, "one main landmark required")
        require(bool(page.lang), "html lang required")
        for key in ("description","viewport","robots","og:title","og:description","og:url","og:type","twitter:card","twitter:title","twitter:description","og:image","og:image:alt","twitter:image","twitter:image:alt"):
            require(len(page.meta.get(key,[])) == 1 and bool(page.meta[key][0]), f"missing/duplicate {key}")
        require(page.meta.get("og:url") == [expected], "og:url differs from canonical")
        for value, seen, field in [(page.titles, titles,"title"),(page.meta.get("description",[]),descriptions,"description")]:
            if value:
                key = value[0].casefold()
                require(key not in seen, f"duplicate {field} with {seen.get(key)}")
                seen[key] = name
        if name in ("index.html", "cv.html"): require(bool(page.schemas), "JSON-LD missing")
        for schema in page.schemas:
            try:
                obj = json.loads(schema)
                require(isinstance(obj, dict) and obj.get("@context") == "https://schema.org", "JSON-LD context missing")
            except ValueError: errors.append(f"{name}: invalid JSON-LD")
        for img in page.images:
            require("alt" in img, "image missing alt")
            if not img.get("width") or not img.get("height"): warnings.append(f"{name}: image dimensions missing: {img.get('src')}")
        for key in ("og:image", "twitter:image"):
            for image in page.meta.get(key, []):
                parts = urlsplit(image)
                require(parts.scheme == "https" and parts.netloc == urlsplit(DOMAIN).netloc and (ROOT / parts.path.lstrip("/")).is_file(), f"{key} missing local image")
        robots = ",".join(page.meta.get("robots", [])).lower()
        require("nofollow" not in robots, "unexpected nofollow directive")
        require(("noindex" in robots) == (name in INTENTIONAL_NOINDEX), "unexpected indexing policy")
        if "noindex" not in robots: indexed.append(expected)
        for href in page.links:
            target = urlsplit(urljoin(expected, href))
            if target.scheme not in ("http","https") or target.netloc != urlsplit(DOMAIN).netloc: continue
            rel = unquote(target.path).lstrip("/") or "index.html"
            dest = ROOT / rel
            if dest.is_dir(): dest /= "index.html"
            if not dest.is_file(): errors.append(f"{name}: missing internal target {href}")
            elif target.fragment and dest in pages and unquote(target.fragment) not in pages[dest].ids:
                errors.append(f"{name}: missing fragment {href}")
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f"  <url><loc>{escape(u)}</loc></url>\n" for u in sorted(indexed)) + '</urlset>\n'
    robots = f"User-agent: *\nAllow: /\nSitemap: {DOMAIN}/sitemap.xml\n"
    for file, content in [("sitemap.xml",sitemap),("robots.txt",robots)]:
        path = ROOT / file
        if args.write: path.write_text(content,encoding="utf-8")
        elif not path.exists() or path.read_text(encoding="utf-8") != content: errors.append(f"{file} out of date: run python scripts/seo.py --write")
    for warning in warnings: print("WARNING:", warning)
    for error in errors: print("ERROR:", error)
    print(f"Checked {len(pages)} pages, {len(indexed)} indexable, {len(errors)} errors, {len(warnings)} warnings")
    return bool(errors)
if __name__ == "__main__": raise SystemExit(main())
