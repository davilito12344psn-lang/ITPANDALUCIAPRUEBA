#!/usr/bin/env python3
"""Download the official Castilla y León rural-benefit exclusion list for 2026.

The Junta publishes the municipalities and minor local entities that are EXCLUDED.
This script downloads the current official PDF and extracts its text for human
verification; it deliberately does not infer eligible places or create a live
production catalogue from unreviewed PDF text.
"""
from __future__ import annotations

import hashlib
import html
import json
import subprocess
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

PAGE_URL = "https://tributos.jcyl.es/web/es/beneficios-fiscales/vigente-desde-01012026.html"
OUT = Path("artifacts/cyl-rural-2026")
OUT.mkdir(parents=True, exist_ok=True)

def get(url: str) -> bytes:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "ITPRF-Andalucia-tax-protocol-audit/1.0"},
    )
    with urllib.request.urlopen(req, timeout=60) as response:
        return response.read()

class AnchorParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[tuple[str, str]] = []
        self.href: str | None = None
        self.parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() == "a":
            self.href = dict(attrs).get("href")
            self.parts = []

    def handle_data(self, data: str) -> None:
        if self.href is not None:
            self.parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "a" and self.href is not None:
            self.links.append((self.href, " ".join(" ".join(self.parts).split())))
            self.href = None
            self.parts = []

page_bytes = get(PAGE_URL)
page = page_bytes.decode("utf-8", errors="replace")
parser = AnchorParser()
parser.feed(page)
candidates = []
for href, label in parser.links:
    lowered = label.casefold()
    if "excluid" in lowered and ("10.000" in label or "3.000" in label):
        candidates.append((label, urllib.parse.urljoin(PAGE_URL, html.unescape(href))))

if not candidates:
    (OUT / "junta-page.html").write_text(page, encoding="utf-8")
    print("No se encontró el enlace oficial al PDF de municipios/entidades excluidos.")
    for href, label in parser.links:
        if any(term in label.casefold() for term in ("excluid", "10.000", "3.000", "municipios")):
            print("ANCHOR: " + label + " -> " + href)
    sys.exit(2)

label, pdf_url = candidates[0]
pdf_bytes = get(pdf_url)
pdf_path = OUT / "junta-rural-excluded-2026.pdf"
pdf_path.write_bytes(pdf_bytes)
text_path = OUT / "junta-rural-excluded-2026.txt"
subprocess.run(["pdftotext", "-layout", str(pdf_path), str(text_path)], check=True)
text = text_path.read_text(encoding="utf-8", errors="replace")

metadata = {
    "source_page": PAGE_URL,
    "source_label": label,
    "source_pdf": pdf_url,
    "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
    "pdf_bytes": len(pdf_bytes),
    "pdf_sha256": hashlib.sha256(pdf_bytes).hexdigest(),
    "extracted_text_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
    "automatically_classified": False,
}
(OUT / "metadata.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(metadata, ensure_ascii=False, indent=2))
print("\n--- PDF TEXT PREVIEW ---\n")
print("\n".join(text.splitlines()[:180]))
