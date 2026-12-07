#!/usr/bin/env python3
"""Build dual_pdf_viewer book folder (1.pdf, 2.pdf, …) from numbered trip photos."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

import img2pdf


def numeric_sort_key(path: Path) -> tuple:
    m = re.match(r"^(\d+)", path.stem)
    return (int(m.group(1)) if m else 10**9, path.name)


def image_paths(photos_dir: Path) -> list[Path]:
    exts = {".jpg", ".jpeg", ".png", ".webp"}
    files = [p for p in photos_dir.iterdir() if p.suffix.lower() in exts and p.is_file()]
    files.sort(key=numeric_sort_key)
    manifest = photos_dir / "manifest.json"
    if manifest.is_file():
        try:
            data = json.loads(manifest.read_text(encoding="utf-8"))
            count = int(data.get("count") or 0)
            if count > 0:
                ext = data.get("ext") or ".jpeg"
                ordered = []
                for i in range(1, count + 1):
                    for e in (ext, ".jpeg", ".jpg", ".png"):
                        candidate = photos_dir / f"{i}{e}"
                        if candidate.is_file():
                            ordered.append(candidate)
                            break
                if ordered:
                    return ordered
        except (json.JSONDecodeError, TypeError, ValueError):
            pass
    return files


def photos_to_pdf_book(photos_dir: Path, output_dir: Path) -> int:
    images = image_paths(photos_dir)
    if not images:
        return 0
    output_dir.mkdir(parents=True, exist_ok=True)
    for old in output_dir.glob("*.pdf"):
        old.unlink()
    for i, img in enumerate(images, start=1):
        pdf_bytes = img2pdf.convert(str(img))
        (output_dir / f"{i}.pdf").write_bytes(pdf_bytes)
    return len(images)


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert numbered photos to per-page PDFs for visual-book.")
    parser.add_argument(
        "photos_dir",
        type=Path,
        help="Folder with 1.jpeg, 2.jpeg, … (and optional manifest.json)",
    )
    parser.add_argument(
        "output_dir",
        type=Path,
        nargs="?",
        help="Output book folder (default: photos_dir/../photos-pdf)",
    )
    args = parser.parse_args()
    photos_dir = args.photos_dir
    if not photos_dir.is_dir():
        print(f"Not a directory: {photos_dir}", file=sys.stderr)
        sys.exit(1)
    out = args.output_dir or photos_dir.parent / "photos-pdf"
    n = photos_to_pdf_book(photos_dir, out)
    if not n:
        print("No images found.", file=sys.stderr)
        sys.exit(1)
    print(f"Wrote {n} page PDFs to {out}")


if __name__ == "__main__":
    main()