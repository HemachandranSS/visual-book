#!/usr/bin/env python3
"""Merge uploaded book list files into Visual Books index pages."""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from urllib.parse import unquote, quote

ROOT = Path(__file__).resolve().parents[1]
ATT = Path(
    "/home/cipl1168/.cursor/projects/home-cipl1168-Music-visual-book/attachments/"
    "1ad943d3-d77b-495a-b36f-d1d7b99de7a6"
)
MUSIC = Path("/home/cipl1168/Music")

MAGazine_RE = re.compile(
    r"(?i)(digit|electronics_for_you|india_today|open_source_for_you|osfy|efy)"
)

AI_SECTIONS = {
    "ai_rag": "RAG and Knowledge Graphs",
    "ai_agentic": "Agentic AI",
    "ai_gen": "Generative AI and LLMs",
    "ai_nlp": "Natural Language Processing",
    "ai_ml": "Machine Learning and Deep Learning",
    "ai_data": "Data Science and Analytics",
}

TECH_GRID = {
    "tech_web": "jsGrid",
    "tech_api": "securityGrid",
    "tech_devops": "cloudGrid",
    "tech_dev": "testingGrid",
    "tech_ai_tools": "computingGrid",
}

TECH_COUNT_ID = {
    "tech_web": "jsCount",
    "tech_api": "securityCount",
    "tech_devops": "cloudCount",
    "tech_dev": "testingCount",
    "tech_ai_tools": "computingCount",
}


def norm_slug(slug: str) -> str:
    s = unquote(slug).strip()
    s = re.sub(r"\s*\(\d+\)\s*$", "", s)
    return s.casefold()


def slug_to_title(slug: str) -> str:
    return unquote(slug).replace("_", " ").strip()


def book_href(slug: str, repo: str) -> str:
    """URL-safe book path; keep parentheses in slug when present."""
    folder = quote(slug, safe="()-_.!")
    return f"dual_pdf_viewer.html?book={repo}/books/visual-books/{folder}"


def existing_slug_keys() -> set[str]:
    keys: set[str] = set()
    for folder in (ROOT / "pages", ROOT / "assets"):
        for p in folder.rglob("*"):
            if p.suffix not in {".html", ".js"}:
                continue
            for m in re.finditer(r"visual-books/([^\"'&?]+)", p.read_text(errors="ignore")):
                keys.add(norm_slug(m.group(1)))
    return keys


def local_slug_repo() -> dict[str, str]:
    out: dict[str, str] = {}
    for bdir in MUSIC.glob("books*/books/visual-books"):
        repo = bdir.parts[-3]
        for name in bdir.iterdir():
            if name.is_dir():
                out[name.name] = repo
    return out


def load_list_entries() -> dict[str, str]:
    slug_repo = local_slug_repo()
    seen: dict[str, str] = {}

    def repo_for(slug: str, hint: str | None) -> str:
        if slug in slug_repo:
            return slug_repo[slug]
        if hint:
            return hint
        for b in range(32, 45):
            r = f"books{b}"
            if (MUSIC / r / "books/visual-books" / slug).is_dir():
                return r
        return "books44"

    for lf in sorted(ATT.glob("books*.txt")):
        stem = lf.stem
        base = stem.split("_")[0]
        hint = base if re.fullmatch(r"books\d+", base) else None
        for line in lf.read_text().splitlines():
            slug = line.strip()
            if not slug or MAGazine_RE.search(slug):
                continue
            seen[slug] = repo_for(slug, hint)
    return seen


def classify(slug: str) -> str:
    s = slug.lower()
    if "customer_relationship_management" in s or "modern_erp" in s:
        return "skip_dup"
    if any(
        k in s
        for k in (
            "encyclopedia_of_electronic",
            "make_electronics",
            "garbage_world",
            "the_gas",
            "silicon_man",
        )
    ):
        return "misc_electronics"
    if "playwright" in s or "web_automation" in s:
        return "tech_web"
    if "api_design_patterns" in s:
        return "tech_api"
    if "keycloak" in s:
        return "skip_dup"
    if "sre_with_aiops" in s or "noops" in s or "operational_ai_with_docker" in s:
        return "tech_devops"
    if "software_engineering" in s and "codex" in s:
        return "tech_dev"
    if "vibe_coding" in s or ("claude_code" in s and "tips" in s):
        return "tech_ai_tools"
    if "python_3_and_feature" in s or "feature_engineering" in s:
        return "ai_ml"
    if re.search(
        r"(^|_)(rag)(_|$|-|n)|retrieval|vector_database|knowledge_graph",
        s,
    ):
        return "ai_rag"
    if any(
        k in s
        for k in (
            "agentic",
            "ai_agent",
            "agents_",
            "_agents",
            "autogen",
            "agentforce",
            "multi-agent",
            "multi_agent",
            "copilot_studio",
        )
    ) or s.startswith("agents"):
        return "ai_agentic"
    if "mcp" in s or "model_context_protocol" in s or "langgraph" in s:
        return "ai_agentic"
    if any(
        k in s
        for k in (
            "generative_ai",
            "gen_ai",
            "llm",
            "langchain",
            "claude",
            "codex",
            "chatgpt",
            "transformer",
            "multimodal",
        )
    ):
        return "ai_gen"
    if any(k in s for k in ("nlp", "life_sciences", "healthcare")) and "langchain" in s:
        return "ai_nlp"
    if "langchain" in s and "rag" not in s:
        return "ai_gen"
    if any(k in s for k in ("data_science", "data_engineering", "analytics")):
        return "ai_data"
    if any(k in s for k in ("machine_learning", "deep_learning")):
        return "ai_ml"
    if "ai_for_the_ordinary" in s or "life_with_ai" in s or "sustainable_ai" in s:
        return "ai_gen"
    return "ai_agentic"


def card_html(slug: str, repo: str) -> str:
    title = slug_to_title(slug)
    href = book_href(slug, repo)
    return f"""                <a class="card"
                    href="{href}"
                    target="_blank">
                    <h2 class="card-title">{title}</h2>
                </a>
"""


def collect_new() -> tuple[dict[str, list[tuple[str, str]]], list[str]]:
    exist = existing_slug_keys()
    entries = load_list_entries()
    by_cat: dict[str, list[tuple[str, str]]] = {}
    skipped: list[str] = []
    for slug, repo in sorted(entries.items()):
        if norm_slug(slug) in exist:
            skipped.append(slug)
            continue
        cat = classify(slug)
        if cat == "skip_dup":
            skipped.append(slug)
            continue
        by_cat.setdefault(cat, []).append((slug, repo))
    return by_cat, skipped


def insert_before_grid_close(html: str, grid_id: str | None, section_title: str | None, cards: str) -> str:
    if grid_id:
        pat = rf'(<section id="{re.escape(grid_id)}" class="grid">)(.*?)(</section>)'
    elif section_title:
        pat = (
            rf'(<h2 class="section-title">{re.escape(section_title)}</h2>.*?'
            rf'<section class="grid">)(.*?)(</section>)'
        )
    else:
        raise ValueError("need grid_id or section_title")
    m = re.search(pat, html, flags=re.DOTALL)
    if not m:
        raise RuntimeError(f"Could not find grid for {grid_id or section_title}")
    inner = m.group(2)
    if not inner.endswith("\n"):
        inner += "\n"
    replacement = m.group(1) + inner + cards + m.group(3)
    return html[: m.start()] + replacement + html[m.end() :]


def count_grid_cards(html: str, grid_id: str | None, section_title: str | None) -> int:
    if grid_id:
        pat = rf'<section id="{re.escape(grid_id)}" class="grid">(.*?)</section>'
    else:
        pat = (
            rf'<h2 class="section-title">{re.escape(section_title)}</h2>.*?'
            rf'<section class="grid">(.*?)</section>'
        )
    m = re.search(pat, html, flags=re.DOTALL)
    if not m:
        return 0
    return len(re.findall(r'class="card"', m.group(1)))


def update_ai_section_note(html: str, section_title: str, count: int) -> str:
    label = "Book" if count == 1 else "Books"
    pat = (
        rf'(<h2 class="section-title">{re.escape(section_title)}</h2>\s*'
        rf'<div class="section-note">)(\d+ Books?)(</div>)'
    )
    return re.sub(pat, rf"\g<1>{count} {label}\g<3>", html, count=1)


def apply_ai_index(by_cat: dict[str, list[tuple[str, str]]]) -> int:
    path = ROOT / "pages/ai_index.html"
    html = path.read_text()
    added = 0
    for cat, section_title in AI_SECTIONS.items():
        items = by_cat.get(cat, [])
        if not items:
            continue
        cards = "".join(card_html(s, r) for s, r in items)
        html = insert_before_grid_close(html, None, section_title, cards)
        n = count_grid_cards(html, None, section_title)
        html = update_ai_section_note(html, section_title, n)
        added += len(items)
    total = len(re.findall(r'class="card"', html))
    html = re.sub(
        r'(<div class="count">)\d+ Books?(</div>)',
        rf"\g<1>{total} Books\g<2>",
        html,
        count=1,
    )
    path.write_text(html)
    return added


def apply_technology(by_cat: dict[str, list[tuple[str, str]]]) -> int:
    path = ROOT / "pages/technology_index.html"
    js_path = ROOT / "assets/technology_index.js"
    html = path.read_text()
    js = js_path.read_text()
    added = 0
    for cat, grid_id in TECH_GRID.items():
        items = by_cat.get(cat, [])
        if not items:
            continue
        cards = "".join(card_html(s, r) for s, r in items)
        html = insert_before_grid_close(html, grid_id, None, cards)
        n = count_grid_cards(html, grid_id, None)
        count_id = TECH_COUNT_ID[cat]
        html = re.sub(
            rf'(id="{count_id}" class="section-note"></div>)',
            rf'id="{count_id}" class="section-note">{n} Books</div>',
            html,
            count=1,
        )
        new_urls: list[str] = []
        for slug, repo in items:
            url = f"https://hemachandranss.github.io/{repo}/books/visual-books/{quote(slug, safe='()-_.!')}"
            if url not in js:
                new_urls.append(url)
        if new_urls:
            js = re.sub(
                r"\n];\n\nconst normalizeBookPath",
                "\n"
                + "".join(f"    '{u}',\n" for u in new_urls)
                + "];\n\nconst normalizeBookPath",
                js,
                count=1,
            )
        added += len(items)
    path.write_text(html)
    js_path.write_text(js)
    return added


def apply_misc(by_cat: dict[str, list[tuple[str, str]]]) -> int:
    items = by_cat.get("misc_electronics", [])
    if not items:
        return 0
    path = ROOT / "pages/miscellaneous_index.html"
    js_path = ROOT / "assets/miscellaneous_index.js"
    html = path.read_text()
    cards = "".join(card_html(s, r) for s, r in items)
    block = f"""
            <div class="section-head">
                <h2 class="section-title">Electronics, DIY, and Fiction</h2>
                <div class="section-note">{len(items)} Books</div>
            </div>
            <section class="grid">
{cards}            </section>
"""
    marker = '<div class="section-head">\n                <h2 class="section-title">UPSC</h2>'
    if "Electronics, DIY, and Fiction" in html:
        raise RuntimeError("Electronics section already present")
    html = html.replace(marker, block + marker, 1)
    path.write_text(html)

    js = js_path.read_text()
    new_urls: list[str] = []
    for slug, repo in items:
        url = f"https://hemachandranss.github.io/{repo}/books/visual-books/{quote(slug, safe='()-_.!')}"
        if url not in js:
            new_urls.append(url)
    if new_urls:
        js = re.sub(
            r"\n];\n\nconst normalizeBookPath",
            "\n"
            + "".join(f"    '{u}',\n" for u in new_urls)
            + "];\n\nconst normalizeBookPath",
            js,
            count=1,
        )
    js_path.write_text(js)
    return len(items)


def apply_all(by_cat: dict[str, list[tuple[str, str]]]) -> None:
    n = apply_ai_index(by_cat)
    n += apply_technology(by_cat)
    n += apply_misc(by_cat)
    print(f"Applied {n} new book cards.")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="Patch index HTML/JS files")
    args = parser.parse_args()
    by_cat, skipped = collect_new()
    total_new = sum(len(v) for v in by_cat.values())
    print(f"New books to add: {total_new}, skipped (already listed): {len(skipped)}")
    for cat in sorted(by_cat):
        print(f"  {cat}: {len(by_cat[cat])}")
    if args.apply:
        apply_all(by_cat)
    return 0


if __name__ == "__main__":
    sys.exit(main())