#!/usr/bin/env python3
"""Download the official Castilla y León rural-benefit exclusion list for 2026.

The Junta publishes the municipalities and minor local entities that are EXCLUDED.
This script follows the official portal links from the Junta's 2024 notice to the
current 2026 section and extracts the PDF text for human verification. It
deliberately does not infer eligible places or create a production catalogue
from unreviewed PDF text.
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

NOTICE_URL = "https://tributos.jcyl.es/web/jcyl/Tributos/es/Plantilla100Detalle/1284190141313/Noticia/1285360694267/_"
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

def links_from(url: str) -> list[tuple[str, str]]:
    raw = get(url).decode("utf-8", errors="replace")
    parser = AnchorParser()
    parser.feed(raw)
    return [(urllib.parse.urljoin(url, html.unescape(href)), label) for href, label in parser.links if href]

notice_links = links_from(NOTICE_URL)
portal_candidates = [
    url for url, label in notice_links
    if "municipios y entidades locales menores con beneficios fiscales" in label.casefold()
    or "portal tributario" in label.casefold()
]
if not portal_candidates:
    print("No se encontró desde la noticia oficial el enlace al apartado de beneficios fiscales.")
    for url, label in notice_links:
        if any(term in label.casefold() for term in ("municipios", "beneficios", "portal tributario")):
            print("ANCHOR: " + label + " -> " + url)
    sys.exit(2)

portal_url = portal_candidates[0]
portal_links = links_from(portal_url)
year_candidates = [
    url for url, label in portal_links
    if "vigente desde 01/01/2026" in label.casefold()
    or "vigente desde 01/01/2026" in url.casefold()
]
if not year_candidates:
    (OUT / "portal-page.html").write_bytes(get(portal_url))
    print("No se encontró la versión vigente desde 01/01/2026 en el apartado oficial.")
    for url, label in portal_links:
        if any(term in label.casefold() for term in ("vigente", "2026", "municipios", "entidades")):
            print("ANCHOR: " + label + " -> " + url)
    sys.exit(3)

year_url = year_candidates[0]
year_links = links_from(year_url)
pdf_candidates = [
    (label, url) for url, label in year_links
    if "excluid" in label.casefold()
    and ("10.000" in label or "3.000" in label)
]
if not pdf_candidates:
    (OUT / "year-page.html").write_bytes(get(year_url))
    print("No se encontró el PDF oficial de entidades excluidas en la página 2026.")
    for url, label in year_links:
        if any(term in label.casefold() for term in ("excluid", "10.000", "3.000", "municipios")):
            print("ANCHOR: " + label + " -> " + url)
    sys.exit(4)

label, pdf_url = pdf_candidates[0]
pdf_bytes = get(pdf_url)
pdf_path = OUT / "junta-rural-excluded-2026.pdf"
pdf_path.write_bytes(pdf_bytes)
text_path = OUT / "junta-rural-excluded-2026.txt"
subprocess.run(["pdftotext", "-layout", str(pdf_path), str(text_path)], check=True)
text = text_path.read_text(encoding="utf-8", errors="replace")

metadata = {
    "official_notice": NOTICE_URL,
    "portal_page": portal_url,
    "year_page": year_url,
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
