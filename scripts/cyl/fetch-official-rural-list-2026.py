#!/usr/bin/env python3
"""Download the official Castilla y León rural-benefit exclusion list for 2026.

This audit follows only official Junta URLs. It downloads the exclusion list
and extracts text for manual verification; it never creates an eligible-place
catalogue from unreviewed PDF text.
"""
from __future__ import annotations

import hashlib
import html
import json
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

START_URLS = [
    "https://tributos.jcyl.es/web/es/beneficios-fiscales/impuesto-sobre-transmisiones-patrimoniales.html",
    "https://tributos.jcyl.es/web/es/beneficios-fiscales/vigente-desde-01012026.html",
    "https://tributos.jcyl.es/web/jcyl/Tributos/es/Plantilla100Detalle/1284190141313/Noticia/1285360694267/_",
    "https://www.tributos.jcyl.es/web/es/beneficios-fiscales/vigente-desde-01012026.html",
    "https://www.tributos.jcyl.es/web/jcyl/Tributos/es/Plantilla100Detalle/1284190141313/Noticia/1285360694267/_",
    "https://tributos.jcyl.es/",
]
OUT = Path("artifacts/cyl-rural-2026")
OUT.mkdir(parents=True, exist_ok=True)

def get(url: str) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "es-ES,es;q=0.9,en;q=0.8",
            "Referer": "https://tributos.jcyl.es/",
            "Cache-Control": "no-cache",
        },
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

accessible: list[tuple[str, list[tuple[str, str]]]] = []
failures: list[str] = []
for url in START_URLS:
    try:
        accessible.append((url, links_from(url)))
    except urllib.error.HTTPError as exc:
        failures.append(f"{exc.code} {url}")
    except Exception as exc:
        failures.append(f"{type(exc).__name__} {url}: {exc}")

if not accessible:
    print("No se pudo acceder a las páginas oficiales de la Junta desde el runner.")
    print("\n".join(failures))
    sys.exit(2)

year_pages: list[str] = []
portal_pages: list[str] = []
for source_url, links in accessible:
    if "vigente-desde-01012026" in source_url.casefold():
        year_pages.append(source_url)
    for url, label in links:
        lower_label = label.casefold()
        if "vigente desde 01/01/2026" in lower_label or "vigente-desde-01012026" in url.casefold():
            year_pages.append(url)
        if "municipios y entidades locales menores con beneficios fiscales" in lower_label:
            portal_pages.append(url)

for portal_url in portal_pages:
    try:
        portal_links = links_from(portal_url)
        for url, label in portal_links:
            if "vigente desde 01/01/2026" in label.casefold() or "vigente-desde-01012026" in url.casefold():
                year_pages.append(url)
    except Exception as exc:
        failures.append(f"{type(exc).__name__} {portal_url}: {exc}")

year_pages = list(dict.fromkeys(year_pages))
if not year_pages:
    print("No se encontró la página oficial vigente desde 01/01/2026.")
    print("Páginas accesibles:")
    for source_url, links in accessible:
        print("PAGE: " + source_url)
        for url, label in links:
            if any(term in label.casefold() for term in ("municipios", "beneficios", "vigente", "2026")):
                print("ANCHOR: " + label + " -> " + url)
    print("Errores:")
    print("\n".join(failures))
    sys.exit(3)

year_url = year_pages[0]
year_links = links_from(year_url)
pdf_candidates = [
    (label, url) for url, label in year_links
    if "excluid" in label.casefold() and ("01.01.2025" in url or "01.01.2025" in urllib.parse.unquote(url))
]
if not pdf_candidates:
    print("No se encontró el PDF oficial de entidades excluidas en la página 2026: " + year_url)
    for url, label in year_links:
        if any(term in label.casefold() for term in ("excluid", "10.000", "3.000", "municipios")):
            print("ANCHOR: " + label + " -> " + url)
    sys.exit(4)

label, pdf_url = pdf_candidates[0]
elm_csv_url = "https://datosabiertos.jcyl.es/web/jcyl/risp/es/sector-publico/entidades-locales-menores/1284278802557.csv"
municipality_csv_url = "https://datosabiertos.jcyl.es/web/jcyl/risp/es/sector-publico/municipios/1284278782067.csv"
elm_csv = get(elm_csv_url)
municipality_csv = get(municipality_csv_url)
elm_csv_path = OUT / "junta-entities-minor.csv"
municipality_csv_path = OUT / "junta-municipalities.csv"
elm_csv_path.write_bytes(elm_csv)
municipality_csv_path.write_bytes(municipality_csv)
pdf_bytes = get(pdf_url)
pdf_path = OUT / "junta-rural-excluded-2026.pdf"
pdf_path.write_bytes(pdf_bytes)
text_path = OUT / "junta-rural-excluded-2026.txt"
subprocess.run(["pdftotext", "-layout", str(pdf_path), str(text_path)], check=True)
text = text_path.read_text(encoding="utf-8", errors="replace")

metadata = {
    "year_page": year_url,
    "source_label": label,
    "source_pdf": pdf_url,
    "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
    "pdf_bytes": len(pdf_bytes),
    "pdf_sha256": hashlib.sha256(pdf_bytes).hexdigest(),
    "extracted_text_sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
    "official_elm_csv": elm_csv_url,
    "elm_csv_bytes": len(elm_csv),
    "elm_csv_sha256": hashlib.sha256(elm_csv).hexdigest(),
    "official_municipality_csv": municipality_csv_url,
    "municipality_csv_bytes": len(municipality_csv),
    "municipality_csv_sha256": hashlib.sha256(municipality_csv).hexdigest(),
    "automatically_classified": False,
}
(OUT / "metadata.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(metadata, ensure_ascii=False, indent=2))
print("\n--- PDF TEXT PREVIEW ---\n")
print("\n".join(text.splitlines()[:180]))
