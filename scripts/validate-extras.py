#!/usr/bin/env python3
"""Verify PWA assets and RSS structure without network access."""
from pathlib import Path
import json, struct, xml.etree.ElementTree as ET, re
root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / "manifest.webmanifest").read_text())
assert manifest["scope"] == "/" and manifest["start_url"] == "/"
for icon in manifest["icons"]:
    data = (root / icon["src"].lstrip("/")).read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    w, h = struct.unpack(">II", data[16:24])
    assert f"{w}x{h}" == icon["sizes"]
rss = ET.parse(root / "rss.xml").getroot()
assert rss.tag == "rss" and rss.attrib["version"] == "2.0"
items = rss.findall("./channel/item")
assert items and len({i.findtext("guid") for i in items}) == len(items)
assert all(i.findtext("title") and i.findtext("link").startswith("https://") for i in items)
sw = (root / "sw.js").read_text()
for key in ("PAGES","ASSETS"):
    urls = json.loads(re.search(r"const "+key+r" = new Set\((\[.*?\])\);",sw).group(1))
    for url in urls:
        path = root / url.lstrip("/")
        assert (path / "index.html" if path.is_dir() else path).is_file(), url
        assert url not in ("/family.html","/memories.html")
qr = ET.parse(root / "assets/contact-qr.svg").getroot()
assert qr.attrib["viewBox"] == "0 0 37 37"
assert "https://balamuraleekrishna.in/contact.html" in (root / "assets/contact-qr.svg").read_text()
for path in (root / "ml").glob("*.html"):
    assert '<html lang="ml">' in path.read_text()
print(f"Validated {len(items)} RSS entries, PWA manifest, icons, offline assets and Malayalam pages.")
