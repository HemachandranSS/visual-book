#!/usr/bin/env python3
"""Build compact catalogues for the NCERT and TN SCERT sections."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def save(name, data):
    (ROOT / "assets" / name).write_text(
        json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )


def ncert():
    src = load("ncert_textbook_links.json")
    base = "https://ncert.nic.in/textbook/pdf/"
    classes = {}
    for b in src["books"]:
        if b.get("note"):  # mislinked entry on the NCERT site
            continue
        c = classes.setdefault(b["class_id"], {"id": b["class_id"], "label": b["class_label"], "books": []})
        c["books"].append({
            "subject": b["subject"],
            "title": b["title"],
            "medium": b["medium"],
            "chapters": b["chapters"],
            "page": b["book_page"],
            "files": [[f["label"], f["url"].removeprefix(base)] for f in b["files"]],
        })
    save("ncert_textbooks.json", {
        "source": src["source_page"], "updated": src["scraped_on"], "base": base,
        "classes": list(classes.values()),
    })


def tn_scert():
    src = load("tn_scert_textbook_links.json")
    base = "https://d21mc000xink7q.cloudfront.net/scert/textbook/syllabuspdf/"
    classes = {}
    for b in sorted(src["books"], key=lambda x: x["class_id"]):
        if not b["available"]:
            continue
        cid = b["class_id"]
        c = classes.setdefault(cid, {"id": cid, "label": f"Class {ROMAN[cid - 1]}", "books": []})
        term = {"Term-Full": "Full year", "": ""}.get(b["term"], b["term"].replace("-", " "))
        c["books"].append({
            "subject": b["subject"],
            "title": b["subject"],
            "medium": b["medium"],
            "term": term,
            "files": [["Full book", b["url"].removeprefix(base)]],
        })
    save("tn_scert_textbooks.json", {
        "source": src["source_page"], "updated": src["scraped_on"], "base": base,
        "classes": list(classes.values()),
    })


if __name__ == "__main__":
    ncert()
    tn_scert()
