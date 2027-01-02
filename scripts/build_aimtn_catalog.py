#!/usr/bin/env python3
"""Build assets/tnpsc/tnpsc_aimtn.json from @aimtn public playlists (yt-dlp)."""

from __future__ import annotations

import json
import re
import subprocess
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "tnpsc" / "tnpsc_aimtn.json"
CHANNEL_ID = "UCCyRi6xglLj3fNaXaTtNLXg"
PLAYLISTS_URL = "https://www.youtube.com/@aimtn/playlists"

# Topic playlists not always listed on the channel Playlists tab
EXTRA_PLAYLISTS = [
    "PLbzZaesUcQfukkGy1E8jWXDvJyR8Xa1BU",
    "PLbzZaesUcQfub8W8o2IQ3iCnvkRySfuEI",
    "PLbzZaesUcQfuBkViGwqToU-LT-72Eh5PE",
]

SYLLABUS_UNITS = {
    "g1-u1": "Unit I — General Science",
    "g1-u2": "Unit II — Geography of India",
    "g1-u3": "Unit III — History, culture & national movement",
    "g1-u4": "Unit IV — Indian Polity",
    "g1-u5": "Unit V — Economy & TN development",
    "g1-u6": "Unit VI — TN history, culture & movements",
    "g1-apt": "Aptitude & mental ability",
    "g1-ca": "Current affairs (all units)",
    "g2-lang": "Part A — General Tamil / English",
    "g2-gs": "Part B — General Studies",
    "g2-apt": "Part C — Aptitude",
    "g2-mains": "Group 2 mains (descriptive GS)",
    "g2a-mains": "Group 2A mains (CBT GS + reasoning)",
    "g3-tamil": "Part A — Tamil eligibility",
    "g3-gs": "Part B — GS (+2 standard)",
    "g3-apt": "Part C — Aptitude",
    "g4-tamil": "Part A — Tamil eligibility-cum-scoring",
    "g4-gs": "Parts B & C — GS & aptitude (SSLC)",
    "g4-ca": "Current affairs (Group 4)",
    "strategy": "Exam strategy & motivation",
}


def yt_playlists_json(url: str) -> dict:
    proc = subprocess.run(
        ["yt-dlp", "--flat-playlist", "-J", url],
        capture_output=True,
        text=True,
        timeout=120,
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr[:500])
    raw = proc.stdout.strip()
    return json.loads(raw[raw.find("{") :])


def playlist_meta(pid: str) -> dict | None:
    proc = subprocess.run(
        ["yt-dlp", "--flat-playlist", "-J", f"https://www.youtube.com/playlist?list={pid}"],
        capture_output=True,
        text=True,
        timeout=60,
    )
    if proc.returncode != 0:
        return None
    pl = json.loads(proc.stdout)
    if pl.get("channel_id") != CHANNEL_ID:
        return None
    return {
        "id": pid,
        "title": pl.get("title", ""),
        "count": len(pl.get("entries") or []),
        "url": f"https://www.youtube.com/playlist?list={pid}",
    }


def is_noise(title: str) -> bool:
    t = title.upper()
    if t.startswith("ANNOUNCEMENT"):
        return True
    if any(x in t for x in ("IBPS", "SSC MTS", "RRB NTPC", "TNUSRB", "KAP |", "MISSION KYC")):
        return True
    if t == "SHORTS":
        return True
    if "BEGINNER" in t and "UPSC" in t:
        return True
    admin = (
        "EMPLOYEE WELL BEING",
        "ORGANIZATIONAL BEHAVIOUR",
        "OFFICE PROCEDURES",
        "LIFE STYLE MANAGEMENT",
        "MINDFUL MEDITATION",
        "CRISIS MANAGEMENT",
        "RISK MANAGEMENT",
        "CHILD SAFETY",
        "INTERNET SAFETY",
        "BIS",
    )
    if any(a in t for a in admin):
        return True
    return False


def classify(item: dict) -> tuple[list[str], list[str], str]:
    """Returns groups, unit keys, kind: playlist | search."""
    title = item["title"]
    t = title.lower()
    groups: set[str] = set()
    units: set[str] = set()
    kind = "playlist"

    if "group 1" in t or "group- 1" in t or "grp 1" in t or "group i prelims" in t:
        groups.add("group1")
    if "group 2" in t or "group-2" in t or "g2 " in f"{t} ":
        groups.add("group2")
    if "2a" in t or "ii a" in t:
        groups.add("group2")
    if "group 4" in t or "group-4" in t or "group iv" in t:
        groups.add("group4")
    if "tnpsc" in t and not groups:
        groups.update({"group1", "group2", "group3", "group4"})

    if "indian polity" in t or t == "rti":
        units.add("g1-u4")
        groups.add("group1")
        groups.add("group2")
        groups.add("group3")
        groups.add("group4")
    if "inm" in t or "national movement" in t:
        units.add("g1-u3")
        groups.add("group1")
    if "history" in t or "historical talks" in t:
        units.update({"g1-u3", "g1-u6"})
        groups.add("group1")
    if "geograph" in t:
        units.add("g1-u2")
        groups.add("group1")
    if "econom" in t:
        units.add("g1-u5")
        groups.add("group1")
    if "psychology" in t or "scientific" in t:
        units.add("g1-u1")
        groups.add("group1")
    if "திருக்குறள்" in title or "thirukkural" in t:
        units.add("g1-u6")
        groups.add("group1")
        groups.add("group4")
    if "tamil class" in t or "mission 80" in t or "tamil book" in t:
        units.update({"g2-lang", "g4-tamil", "g3-tamil"})
        groups.update({"group2", "group3", "group4"})
    if "பொதுத்தமிழ்" in title or "தமிழ் அறிஞர்" in title:
        units.update({"g4-tamil", "g4-gs"})
        groups.add("group4")
    if "current event" in t or "daily crunch" in t or "weekly current" in t:
        units.update({"g1-ca", "g4-ca"})
        groups.update({"group1", "group2", "group3", "group4"})
    if "explained series" in t and "current" in t:
        units.update({"g1-ca", "g4-ca"})
        groups.update({"group1", "group2", "group3", "group4"})
    if "mock test" in t and "group 4" in t:
        units.update({"g4-gs", "g4-ca"})
        groups.add("group4")
    if "mock" in t and "group 1" in t:
        groups.add("group1")
        units.add("strategy")
    if "group 2 mains" in t:
        units.add("g2-mains")
        groups.add("group2")
    if "g2 mock" in t or ("group 2" in t and "mock" in t):
        units.update({"g2-gs", "g2-apt"})
        groups.add("group2")
    if "2a" in t and ("mains" in t or "announcement" in t):
        units.add("g2a-mains")
        groups.add("group2")
    if "aptitude" in t or "1 minute concept" in t:
        units.update({"g1-apt", "g2-apt", "g3-apt", "g4-gs"})
        groups.update({"group1", "group2", "group3", "group4"})
    if "quick recap" in t or "retro revision" in t:
        units.update({"g1-ca", "g2-gs", "g3-gs"})
        groups.update({"group1", "group2", "group3"})
    if "weekly wrap" in t and "group 1" in t:
        units.add("g1-ca")
        groups.add("group1")
    if "strategy" in t or "competitive exam" in t or "let's talk" in t:
        units.add("strategy")

    if not groups:
        groups = set()
    if not units and groups:
        units.add("strategy")

    return sorted(groups), sorted(units), kind


def search_fallbacks() -> list[dict]:
    """Mission 100 classes often ship as single videos — attach channel search links."""
    rows = [
        ("g1-u1", "group1", "MISSION 100 Biology Chemistry Physics Group 1"),
        ("g1-u2", "group1", "MISSION 100 Geography Group 1 Prelims"),
        ("g1-u5", "group1", "MISSION 100 Economy Group 1 Prelims"),
        ("g1-u6", "group1", "MISSION 100 Unit 8 Tamil Nadu Group 1"),
        ("g1-apt", "group1", "MISSION 100 Aptitude Group 1 Unit 10"),
        ("g2-gs", "group2", "TNPSC Group 2 Mission 100"),
        ("g3-gs", "group3", "TNPSC Group 3 GS"),
        ("g4-gs", "group4", "Mission 100 Group 4"),
    ]
    out = []
    for unit, group, q in rows:
        out.append(
            {
                "id": f"search-{unit}",
                "title": f"Search: {q}",
                "count": 0,
                "url": "https://www.youtube.com/@aimtn/search?query=" + urllib.parse.quote(q),
                "groups": [group],
                "units": [unit],
                "kind": "search",
            }
        )
    return out


def main() -> None:
    data = yt_playlists_json(PLAYLISTS_URL)
    by_id: dict[str, dict] = {}
    for entry in data.get("entries") or []:
        pid = entry.get("id")
        if not pid:
            continue
        meta = playlist_meta(pid)
        if not meta:
            continue
        if is_noise(meta["title"]):
            continue
        groups, units, kind = classify(meta)
        if not groups:
            continue
        meta["groups"] = groups
        meta["units"] = units
        meta["kind"] = kind
        by_id[pid] = meta

    for pid in EXTRA_PLAYLISTS:
        if pid in by_id:
            continue
        meta = playlist_meta(pid)
        if not meta or is_noise(meta["title"]):
            continue
        groups, units, kind = classify(meta)
        meta["groups"] = groups or ["group1"]
        meta["units"] = units or ["g1-u3"]
        meta["kind"] = kind
        by_id[pid] = meta

    items = sorted(by_id.values(), key=lambda x: (-x["count"], x["title"].lower()))
    payload = {
        "channel": {
            "name": "AIM TN",
            "handle": "@aimtn",
            "home": "https://www.youtube.com/@aimtn",
            "videos": "https://www.youtube.com/@aimtn/videos",
            "playlists": PLAYLISTS_URL,
        },
        "syllabusUnits": SYLLABUS_UNITS,
        "items": items + search_fallbacks(),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(items)} playlists + {len(payload['items']) - len(items)} search links → {OUT}")


if __name__ == "__main__":
    main()