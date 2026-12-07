#!/usr/bin/env python3
"""Curate a Philately trip dump into numbered photos/, stamps/, videos/ for the hub.

Example:
  python3 scripts/organize_philately_trip.py \\
    philately-passport/assets/imports/Me/07-12-2026-Philatelic-Bureau-Anna-Road-HPO \\
    philately-passport/assets/media/family/me/02-anna-road
"""
from __future__ import annotations

import argparse
import hashlib
import re
import shutil
from pathlib import Path

from PIL import Image

STAMP_NAME_HINTS = (
    "philatelic bureau",
    "cancellation",
    "stamp form",
    "mystamp",
    "my stamp",
)


def parse_wa_time(name: str):
    m = re.search(r"at (\d+\.\d+\.\d+) PM(?: \((\d+)\))?", name)
    if not m:
        return None
    h, mi, sec = [int(float(x)) for x in m.group(1).split(".")]
    sub = int(m.group(2) or 0)
    return (h, mi, sec, sub)


def file_hash(path: Path) -> str:
    h = hashlib.md5()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def ahash(path: Path) -> int:
    im = Image.open(path).convert("L").resize((8, 8), Image.LANCZOS)
    px = list(im.getdata())
    avg = sum(px) / len(px)
    bits = "".join("1" if p >= avg else "0" for p in px)
    return int(bits, 2)


def hamming(a: int, b: int) -> int:
    return bin(a ^ b).count("1")


def is_stamp_scan(path: Path) -> bool:
    lower = path.name.lower()
    if lower.startswith("01") or lower.startswith("02-"):
        return True
    return any(h in lower for h in STAMP_NAME_HINTS)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("source_dir", type=Path)
    ap.add_argument("dest_dir", type=Path)
    ap.add_argument(
        "--front",
        help="Filename to force as photo 1 (e.g. exterior shot)",
    )
    args = ap.parse_args()
    src: Path = args.source_dir
    dst: Path = args.dest_dir

    stamp_files: list[Path] = []
    photo_candidates: list[tuple[tuple, Path]] = []

    for p in sorted(src.iterdir()):
        if p.suffix.lower() not in {".jpeg", ".jpg", ".png", ".webp"}:
            continue
        if is_stamp_scan(p):
            stamp_files.append(p)
            continue
        t = parse_wa_time(p.name)
        if t is None:
            continue
        photo_candidates.append((t, p))

    photo_candidates.sort(key=lambda x: (x[0], -x[1].stat().st_size))

    picked: list[Path] = []
    seen_hash: set[str] = set()
    seen_ahash: list[int] = []
    for _, p in photo_candidates:
        md5 = file_hash(p)
        if md5 in seen_hash:
            continue
        ah = ahash(p)
        if any(hamming(ah, prev) <= 6 for prev in seen_ahash):
            continue
        seen_ahash.append(ah)
        seen_hash.add(md5)
        picked.append(p)

    if args.front:
        front = src / args.front
        if front in picked:
            picked.remove(front)
            picked.insert(0, front)

    for sub in ("photos", "videos", "stamps"):
        (dst / sub).mkdir(parents=True, exist_ok=True)

    for i, p in enumerate(picked, 1):
        shutil.copy2(p, dst / "photos" / f"{i}{p.suffix.lower()}")

    stamp_files.sort(key=lambda p: p.name.lower())
    for i, p in enumerate(stamp_files, 1):
        shutil.copy2(p, dst / "stamps" / f"{i}{p.suffix.lower()}")

    n = 0
    for p in sorted(src.iterdir()):
        if p.suffix.lower() == ".mp4":
            n += 1
            shutil.copy2(p, dst / "videos" / f"{n}.mp4")

    photo_dir = dst / "photos"
    if picked:
        import json
        manifest = {
            "count": len(picked),
            "ext": picked[0].suffix.lower(),
            "revision": __import__("datetime").date.today().isoformat(),
        }
        (photo_dir / "manifest.json").write_text(
            json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
        )
        import subprocess
        import sys

        script = Path(__file__).resolve().parent / "philately_photos_to_pdf_book.py"
        subprocess.run(
            [sys.executable, str(script), str(photo_dir), str(dst / "photos-pdf")],
            check=True,
        )

    print(f"photos={len(picked)} stamps={len(stamp_files)} videos={n} -> {dst}")


if __name__ == "__main__":
    main()