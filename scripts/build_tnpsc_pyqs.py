#!/usr/bin/env python3
"""Scrape TNPSC official PYQ / answer-key listings into assets/tnpsc/tnpsc_pyqs.json."""

from __future__ import annotations

import json
import re
import urllib.request
from dataclasses import asdict, dataclass, field
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "tnpsc" / "tnpsc_pyqs.json"

SOURCES = {
    "descriptive": "https://www.tnpsc.gov.in/english/descriptive-questions.html",
    "objective": "https://www.tnpsc.gov.in/English/question_paper_withoutkey.html",
    "archive": "https://www.tnpsc.gov.in/english/previous-questions.html",
    "answerkey": "https://www.tnpsc.gov.in/English/answerkeys.aspx",
}


@dataclass
class Link:
    label: str
    href: str
    kind: str = "pdf"  # pdf | portal


@dataclass
class PyqRow:
    exam: str
    notification: str = ""
    subject: str = ""
    date: str = ""
    year: str = ""
    group: str = "other"
    stage: str = ""  # prelims | mains | descriptive | objective | keys
    source: str = ""
    links: list[Link] = field(default_factory=list)


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "visual-book-tnpsc-pyq/1.0"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def clean(html_fragment: str) -> str:
    text = unescape(re.sub(r"<[^>]+>", " ", html_fragment))
    return " ".join(text.split())


def normalize_href(href: str) -> str:
    href = unescape(href.strip())
    if href.startswith("../"):
        href = "https://www.tnpsc.gov.in/" + href[3:]
    elif href.startswith("/"):
        href = "https://www.tnpsc.gov.in" + href
    elif not href.startswith("http"):
        href = "https://www.tnpsc.gov.in/english/" + href.lstrip("/")
    return href.replace("https://www.tnpsc.gov.in/static_pdf//", "https://www.tnpsc.gov.in/static_pdf/")


def extract_links(fragment: str) -> list[Link]:
    links: list[Link] = []
    for m in re.finditer(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', fragment, re.S | re.I):
        href = normalize_href(m.group(1))
        label = clean(m.group(2))
        if "Tentativesubjects.aspx" in href:
            links.append(Link(label=label or "Subject-wise tentative keys", href=href, kind="portal"))
        elif ".pdf" in href.lower() or "Answerkey" in href or "anskeys" in href or "dptpreviousyearquestion" in href:
            links.append(Link(label=label or "View PDF", href=href, kind="pdf"))
        elif href and label:
            links.append(Link(label=label, href=href, kind="portal"))
    return links


def classify_group(text: str) -> str:
    e = text.upper().replace("–", "-").replace("—", "-")
    if re.search(
        r"GROUP\s*[-]?\s*IV\b|GROUP-IV\b|CCSE\s*[-]?\s*IV\b|"
        r"COMBINED\s+SUB\s*-?\s*ORDINATE\s+SERVICE|VAO\b|VILLAGE\s+ADMINISTRATIVE",
        e,
    ):
        return "group4"
    if re.search(r"GROUP\s*[-]?\s*III|GROUP-III|CCSE\s*[-]?\s*III|CCSE-III", e):
        return "group3"
    if re.search(
        r"GROUP\s*II\s*A|GROUP-IIA|GROUP IIA|GROUP\s*II\s+AND\s+IIA|GROUP\s*[-]?\s*II\b|CCSE\s*[-]?\s*II",
        e,
    ):
        return "group2"
    if re.search(
        r"GROUP\s*[-]?\s*I[^I]|GROUP-I|GROUP\s*I\b|GROUP\s*IA\b|GROUP\s*I\.A|GROUP\s*I\.B|GROUP\s*I\.C|"
        r"CCSE\s*[-]?\s*I\b|GROUP\s*IC\b|CSS-I",
        e,
    ):
        if not re.search(r"GROUP\s*[-]?\s*(II|III|IV)", e):
            return "group1"
    return "other"


def guess_stage(exam: str, subject: str, source: str) -> str:
    blob = f"{exam} {subject}".upper()
    if source == "answerkey":
        return "keys"
    if "PRELIM" in blob or "PRELIMS" in blob:
        return "prelims"
    if source == "descriptive" or "MAIN" in blob or "MWE" in blob or "WRITTEN" in blob:
        return "mains"
    if source == "objective":
        return "objective"
    if source == "archive":
        return "archive"
    return ""


def infer_year(*parts: str) -> str:
    blob = " ".join(parts)
    blob = re.sub(r"key=[0-9a-f-]{30,}", "", blob, flags=re.I)
    years = re.findall(r"\b(20(?:1[0-9]|2[0-9])\d)\b", blob)
    if years:
        return max(years)
    return ""


def parse_descriptive(html: str) -> list[PyqRow]:
    rows: list[PyqRow] = []
    for m in re.finditer(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", m.group(1), re.S | re.I)
        if len(tds) != 5:
            continue
        exam, date, subject, year, dl = map(clean, tds)
        links = extract_links(tds[4])
        if not links or not exam:
            continue
        rows.append(
            PyqRow(
                exam=exam,
                date=date,
                subject=subject,
                year=year or infer_year(date, exam),
                group=classify_group(exam),
                stage=guess_stage(exam, subject, "descriptive"),
                source="descriptive",
                links=links,
            )
        )
    return rows


def parse_archive(html: str) -> list[PyqRow]:
    rows: list[PyqRow] = []
    for m in re.finditer(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", m.group(1), re.S | re.I)
        if len(tds) != 4:
            continue
        exam, subject, year, dl = clean(tds[0]), clean(tds[1]), clean(tds[2]), tds[3]
        links = extract_links(dl)
        if not links:
            continue
        rows.append(
            PyqRow(
                exam=exam,
                subject=subject,
                year=year or infer_year(exam, subject),
                group=classify_group(f"{exam} {subject}"),
                stage=guess_stage(exam, subject, "archive"),
                source="archive",
                links=links,
            )
        )
    return rows


def parse_objective(html: str) -> list[PyqRow]:
    rows: list[PyqRow] = []
    for m in re.finditer(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", m.group(1), re.S | re.I)
        if len(tds) < 4:
            continue
        notif, exam, date, rest = clean(tds[0]), clean(tds[1]), clean(tds[2]), "".join(tds[3:])
        links = extract_links(rest)
        if not links:
            continue
        label = exam or notif
        group = classify_group(f"{notif} {exam}")
        if group == "other":
            combined = f"{notif} {exam} {' '.join(l.label for l in links)}".upper()
            if "TAMIL ELIGIBILITY" in combined and "APTITUDE" in combined and "503" in combined:
                group = "group3"
            elif "CCSE" in combined or "CIVIL SERVICES EXAMINATION" in combined:
                group = classify_group(combined)
        if group == "other":
            continue
        rows.append(
            PyqRow(
                notification=notif,
                exam=label,
                date=date,
                year=infer_year(notif, exam, date),
                group=group,
                stage="objective",
                source="objective",
                links=links,
            )
        )
    return rows


def parse_answerkey(html: str) -> list[PyqRow]:
    rows: list[PyqRow] = []
    for m in re.finditer(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", m.group(1), re.S | re.I)
        if len(tds) != 6:
            continue
        _sno, notif, exam, date, tentative, final = tds
        notif_c, exam_c, date_c = clean(notif), clean(exam), clean(date)
        links = extract_links(tentative) + extract_links(final)
        if not links:
            continue
        name = exam_c or notif_c
        group = classify_group(f"{notif_c} {exam_c} {date_c}")
        if group == "other":
            continue
        stage = "prelims" if "PRELIM" in name.upper() or re.search(r"GROUP\s*II\s*A\s*:", date_c.upper()) else "keys"
        rows.append(
            PyqRow(
                notification=notif_c,
                exam=name,
                date=date_c,
                year=infer_year(notif_c, exam_c, date_c),
                group=group,
                stage=stage,
                source="answerkey",
                links=links,
            )
        )
    return rows


def dedupe(rows: list[PyqRow]) -> list[PyqRow]:
    seen: set[tuple] = set()
    out: list[PyqRow] = []
    for r in rows:
        key = (r.group, r.exam, r.subject, r.year, r.date, tuple((l.href, l.label) for l in r.links))
        if key in seen:
            continue
        seen.add(key)
        out.append(r)
    return out


def main() -> None:
    all_rows: list[PyqRow] = []
    fetched: dict[str, str] = {}

    parsers = {
        "descriptive": parse_descriptive,
        "archive": parse_archive,
        "objective": parse_objective,
        "answerkey": parse_answerkey,
    }

    for key, url in SOURCES.items():
        html = fetch(url)
        fetched[key] = url
        all_rows.extend(parsers[key](html))

    all_rows = [r for r in dedupe(all_rows) if r.group in {"group1", "group2", "group3", "group4"}]
    all_rows.sort(key=lambda r: (r.group, r.year or "0000", r.exam), reverse=False)
    all_rows.sort(key=lambda r: r.year or "0000", reverse=True)

    payload = {
        "generatedFrom": fetched,
        "officialHub": {
            "descriptive": SOURCES["descriptive"],
            "objectiveWithoutKey": SOURCES["objective"],
            "answerKeys": SOURCES["answerkey"],
            "archive": SOURCES["archive"],
        },
        "rows": [
            {
                **{k: v for k, v in asdict(r).items() if k != "links"},
                "links": [asdict(l) for l in r.links],
            }
            for r in all_rows
        ],
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    counts: dict[str, int] = {}
    for r in all_rows:
        counts[r.group] = counts.get(r.group, 0) + 1
    print(f"Wrote {len(all_rows)} rows to {OUT}")
    print("Counts:", counts)


if __name__ == "__main__":
    main()