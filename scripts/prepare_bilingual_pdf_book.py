#!/usr/bin/env python3
"""Split one PDF into numbered page files for the visual-book viewer (1.pdf, 2.pdf, …)."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter


def split_pdf(pdf_path: Path, output_dir: Path) -> int:
    output_dir.mkdir(parents=True, exist_ok=True)
    reader = PdfReader(str(pdf_path))
    count = len(reader.pages)
    for index, page in enumerate(reader.pages, start=1):
        writer = PdfWriter()
        writer.add_page(page)
        out = output_dir / f"{index}.pdf"
        with out.open("wb") as fh:
            writer.write(fh)
    return count


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Split a PDF into per-page files for hemachandranss.github.io visual-books folders."
    )
    parser.add_argument("pdf", type=Path, help="Source PDF (e.g. Tamil paperback scan)")
    parser.add_argument(
        "output_dir",
        type=Path,
        help="Folder for 1.pdf, 2.pdf, … (e.g. books32/books/visual-books/Why_Bharat_Matters_Tamil_-_S_Jaishankar)",
    )
    args = parser.parse_args()
    if not args.pdf.is_file():
        print(f"Not found: {args.pdf}", file=sys.stderr)
        sys.exit(1)
    n = split_pdf(args.pdf, args.output_dir)
    print(f"Wrote {n} pages to {args.output_dir}")


if __name__ == "__main__":
    main()