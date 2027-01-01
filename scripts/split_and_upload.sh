#!/usr/bin/env bash
# Split PDFs from tmp/, upload to the current booksN GitHub repo, and roll over
# to booksN+1 when the repo reaches the size cap.
# When a repo is filled, publish its main branch on GitHub Pages.
# If one book's split is too large for the current repo, move that book to the
# next repo. GitHub Pages cannot deploy a site of 10 GB or more, so each repo
# is kept at 9 GB. A single book may occupy its own repo only when that book
# itself stays under 9 GB.
# After leftovers move to the next repo, remove the filled local repo folder.
# The GitHub repository stays published.
#
# Place source PDFs directly in tmp/ (not in a subdirectory).
# tmp subdirectories are a buffer: they are left alone unless tmp/ has no PDFs,
# in which case buffer PDFs are moved into tmp/ and then processed.
# Before splitting, strip the _OceanofPDF.com_ filename prefix and redact
# OceanofPDF.com watermarks from the source PDF.
# Duplicate PDFs in tmp/ are removed before splitting.
# Every uploaded book is stored as split pages: 1.pdf, 2.pdf, ...
# Split with qpdf so shared images are not copied into every page file.
# HexaPDF/PyMuPDF page copies can inflate one book by 100x.
# Existing folders that only contain book.pdf are split on the next run.
#
# Usage:
#   ./split_and_upload.sh
#   ./split_and_upload.sh --from-buffer    # also pull PDFs out of tmp subfolders
#   ./split_and_upload.sh --dry-run

set -euo pipefail

MAX_REPO_GB=9
SOFT_REPO_GB=8
PAGES_HARD_GB=10
MIN_FREE_GB=2
MAX_PAGE_BYTES=$((90 * 1024 * 1024))
GITHUB_OWNER="HemachandranSS"
BOOKS_PARENT=""
LIST_DIR=""
FROM_BUFFER=0
DRY_RUN=0
BATCH_NUMBER=1

MAX_REPO_BYTES=$((MAX_REPO_GB * 1000 * 1000 * 1000))
SOFT_REPO_BYTES=$((SOFT_REPO_GB * 1000 * 1000 * 1000))
PAGES_HARD_BYTES=$((PAGES_HARD_GB * 1000 * 1000 * 1000))
MIN_FREE_BYTES=$((MIN_FREE_GB * 1024 * 1024 * 1024))

usage() {
  cat <<'EOF'
Usage: ./split_and_upload.sh [--from-buffer] [--dry-run]

  --from-buffer  Move PDFs from tmp subdirectories into tmp/ before splitting.
  --dry-run      Show the plan without splitting, committing, or creating repos.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --from-buffer) FROM_BUFFER=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown argument: $1" >&2; usage; exit 1 ;;
  esac
done

SCRIPT_PATH="$(readlink -f "$0")"
REPO_DIR="$(pwd)"
REPO_NAME="$(basename "$REPO_DIR")"

if [[ ! "$REPO_NAME" =~ ^books([0-9]+)$ ]]; then
  echo "Run this script from a booksN directory (for example books32)." >&2
  exit 1
fi

REPO_NUMBER="${BASH_REMATCH[1]}"
BOOKS_PARENT="$(dirname "$REPO_DIR")"
LIST_DIR="${BOOKS_PARENT}/uploaded-books-lists"
mkdir -p "$LIST_DIR" "$REPO_DIR/tmp" "$REPO_DIR/books/visual-books" "$REPO_DIR/uploaded_books"

log() { printf '%s\n' "$*"; }
hr() { log "============================================================"; }

bytes_to_gb() {
  # Match the file manager more closely: 1 GB = 1000^3 bytes.
  awk -v b="$1" 'BEGIN { printf "%.2f", b / 1000 / 1000 / 1000 }'
}

bytes_to_gib() {
  awk -v b="$1" 'BEGIN { printf "%.2f", b / 1024 / 1024 / 1024 }'
}

size_report() {
  local books_bytes git_bytes tmp_bytes total_bytes
  books_bytes="$(dir_bytes "$REPO_DIR/books")"
  git_bytes="$(dir_bytes "$REPO_DIR/.git")"
  tmp_bytes="$(dir_bytes "$REPO_DIR/tmp")"
  total_bytes="$(dir_bytes "$REPO_DIR")"
  log "Size breakdown for ${REPO_NAME}:"
  log "  uploaded books/: $(bytes_to_gb "$books_bytes") GB  <- 9 GB cap uses this"
  log "  git history .git/: $(bytes_to_gb "$git_bytes") GB"
  log "  unsplit tmp/: $(bytes_to_gb "$tmp_bytes") GB"
  log "  whole folder: $(bytes_to_gb "$total_bytes") GB"
}

dir_bytes() {
  local path="$1"
  if [[ -e "$path" ]]; then
    du -sb "$path" | awk '{print $1}'
  else
    echo 0
  fi
}

# The 7 GB cap is the uploaded book content in books/.
# tmp/ is not uploaded, and .git/ is local history, so neither is added to the cap.
repo_used_bytes() {
  dir_bytes "$REPO_DIR/books"
}

github_repo_bytes() {
  local kb
  kb="$(gh api "repos/${GITHUB_OWNER}/${REPO_NAME}" --jq '.size' 2>/dev/null || echo 0)"
  echo $((kb * 1024))
}

free_disk_bytes() {
  df -PB1 "$REPO_DIR" | awk 'NR==2 {print $4}'
}

require_free_disk() {
  local avail
  avail="$(free_disk_bytes)"
  log "Free disk: $(bytes_to_gb "$avail") GB"
  if (( avail < MIN_FREE_BYTES )); then
    echo "ERROR: only $(bytes_to_gb "$avail") GB free. Need at least ${MIN_FREE_GB} GB to split and commit safely." >&2
    exit 1
  fi
}

require_tools() {
  local missing=0
  for cmd in git gh qpdf gs du awk find python3 sha256sum; do
    if ! command -v "$cmd" >/dev/null 2>&1; then
      echo "Missing required command: $cmd" >&2
      missing=1
    fi
  done
  if ! python3 -c 'import fitz' >/dev/null 2>&1; then
    echo "Python package PyMuPDF (fitz) is required to remove OceanofPDF watermarks." >&2
    missing=1
  fi
  if (( missing )); then
    exit 1
  fi
}

safe_stem() {
  local name="$1"
  name="${name%.pdf}"
  name="${name%.PDF}"
  printf '%s' "$name"
}

rename_ocean_pdf() {
  local pdf_path="$1"
  local dir base new_path
  dir="$(dirname "$pdf_path")"
  base="$(basename "$pdf_path")"
  if [[ "$base" == _OceanofPDF.com_* ]]; then
    new_path="${dir}/${base#_OceanofPDF.com_}"
    if (( DRY_RUN )); then
      log "[dry-run] rename $base -> $(basename "$new_path")" >&2
      printf '%s' "$pdf_path"
      return 0
    fi
    if [[ -e "$new_path" ]]; then
      log "Duplicate after rename, removing $base" >&2
      rm -f "$pdf_path"
      printf '%s' "$new_path"
      return 0
    fi
    mv "$pdf_path" "$new_path"
    log "Renamed: $base -> $(basename "$new_path")" >&2
    printf '%s' "$new_path"
    return 0
  fi
  printf '%s' "$pdf_path"
}

clean_ocean_pdf() {
  local pdf_path="$1"
  if (( DRY_RUN )); then
    log "[dry-run] remove OceanofPDF.com watermark from $(basename "$pdf_path")"
    return 0
  fi
  python3 - "$pdf_path" <<'PY'
import os
import shutil
import sys
import tempfile

import fitz

# Some PDFs have broken XObject dictionaries. MuPDF prints those as errors
# even when the page can still be read, so keep the cleaner quiet unless
# redaction itself fails.
fitz.TOOLS.mupdf_display_errors(False)

pdf_path = sys.argv[1]
try:
    doc = fitz.open(pdf_path)
except Exception as exc:
    print(f"Could not open PDF for watermark check: {pdf_path}: {exc}")
    raise SystemExit(0)

modified = False
try:
    for page in doc:
        instances = page.search_for("OceanofPDF.com")
        if instances:
            modified = True
            for inst in instances:
                page.add_redact_annot(inst, fill=(1, 1, 1))
            page.apply_redactions()

    if modified:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            temp_path = tmp.name
        doc.save(temp_path, deflate=True)
        doc.close()
        shutil.move(temp_path, pdf_path)
        print(f"Cleaned OceanofPDF watermark: {pdf_path}")
    else:
        doc.close()
        print(f"No OceanofPDF watermark: {pdf_path}")
except Exception as exc:
    try:
        doc.close()
    except Exception:
        pass
    print(f"Watermark cleanup skipped for {pdf_path}: {exc}")
PY
}

prepare_ocean_pdf() {
  local pdf_path="$1"
  pdf_path="$(rename_ocean_pdf "$pdf_path")"
  clean_ocean_pdf "$pdf_path" >&2
  printf '%s' "$pdf_path"
}

prepare_tmp_ocean_pdfs() {
  local pdf
  log "Renaming and cleaning OceanofPDF files in tmp/ before splitting."
  while IFS= read -r -d '' pdf; do
    prepare_ocean_pdf "$pdf" >/dev/null
  done < <(find "$REPO_DIR/tmp" -maxdepth 1 -type f \( -iname '*.pdf' \) ! -name '.*' -print0)
}

remove_duplicate_tmp_pdfs() {
  local search_depth=1
  if (( FROM_BUFFER )); then
    search_depth=20
  fi

  log "Removing duplicate PDFs in tmp/."
  python3 - "$REPO_DIR/tmp" "$REPO_DIR/books/visual-books" "$search_depth" "$DRY_RUN" <<'PY'
import hashlib
import os
import re
import sys

tmp_dir, books_dir, search_depth, dry_run = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4] == "1"

def normalized_key(name):
    base = os.path.basename(name)
    if base.startswith("_OceanofPDF.com_"):
        base = base[len("_OceanofPDF.com_"):]
    base = re.sub(r"_buffer(?=\.pdf$)", "", base, flags=re.I)
    base = re.sub(r" \([0-9]+\)(?=\.pdf$)", "", base, flags=re.I)
    return base.lower()

def keep_score(path):
    base = os.path.basename(path)
    score = 0
    if os.path.dirname(path) == tmp_dir:
        score += 100
    if not base.startswith("_OceanofPDF.com_"):
        score += 50
    if not re.search(r" \([0-9]+\)\.pdf$", base, flags=re.I):
        score += 20
    if not re.search(r"_buffer\.pdf$", base, flags=re.I):
        score += 10
    score += os.path.getsize(path) / 1_000_000
    return score

def file_hash(path):
    digest = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()

pdfs = []
for root, dirs, files in os.walk(tmp_dir):
    rel = os.path.relpath(root, tmp_dir)
    depth = 0 if rel == "." else rel.count(os.sep) + 1
    if depth > search_depth:
        dirs[:] = []
        continue
    if depth >= search_depth:
        dirs[:] = []
    for name in files:
        if name.lower().endswith(".pdf"):
            pdfs.append(os.path.join(root, name))

uploaded = set()
if os.path.isdir(books_dir):
    uploaded = {entry.lower() for entry in os.listdir(books_dir) if os.path.isdir(os.path.join(books_dir, entry))}

removed = 0

# Drop source PDFs that are already uploaded in this repo.
kept = []
for path in pdfs:
    stem = os.path.splitext(normalized_key(path))[0]
    if stem in uploaded:
        print(f"Removing already uploaded duplicate: {path}")
        if not dry_run:
            os.remove(path)
        removed += 1
    else:
        kept.append(path)

def collapse(groups, reason):
    global removed
    survivors = []
    for key, paths in groups.items():
        paths = [p for p in paths if os.path.exists(p) or dry_run]
        if len(paths) <= 1:
            survivors.extend(paths)
            continue
        winner = max(paths, key=keep_score)
        survivors.append(winner)
        for path in paths:
            if path == winner:
                continue
            print(f"Removing {reason} duplicate: {path} (kept {os.path.basename(winner)})")
            if not dry_run and os.path.exists(path):
                os.remove(path)
            removed += 1
    return survivors

name_groups = {}
for path in kept:
    name_groups.setdefault(normalized_key(path), []).append(path)
kept = collapse(name_groups, "name")

hash_groups = {}
for path in kept:
    if dry_run and not os.path.exists(path):
        continue
    hash_groups.setdefault(file_hash(path), []).append(path)
kept = collapse(hash_groups, "content")

print(f"Removed {removed} duplicate PDF(s) from tmp/.")
PY
}

list_tmp_pdfs() {
  find "$REPO_DIR/tmp" -maxdepth 1 -type f \( -iname '*.pdf' \) ! -name '.*' -print0 | sort -z
}

list_pending_pdfs() {
  if (( DRY_RUN )); then
    find "$REPO_DIR/tmp" -type f \( -iname '*.pdf' \) ! -name '.*' -print0 | sort -z
  else
    list_tmp_pdfs
  fi
}

record_existing_books() {
  local dir stem
  [[ -d "$REPO_DIR/books/visual-books" ]] || return 0
  for dir in "$REPO_DIR/books/visual-books"/*; do
    [[ -d "$dir" ]] || continue
    stem="$(basename "$dir")"
    append_uploaded_book "$stem"
  done
}

count_tmp_pdfs() {
  find "$REPO_DIR/tmp" -maxdepth 1 -type f \( -iname '*.pdf' \) ! -name '.*' | wc -l
}

count_buffer_pdfs() {
  find "$REPO_DIR/tmp" -mindepth 2 -type f \( -iname '*.pdf' \) | wc -l
}

promote_buffer_pdfs() {
  local moved=0
  local src dest base
  while IFS= read -r -d '' src; do
    base="$(basename "$src")"
    dest="$REPO_DIR/tmp/$base"
    if [[ -e "$dest" ]]; then
      dest="$REPO_DIR/tmp/${base%.pdf}_buffer.pdf"
    fi
    if (( DRY_RUN )); then
      log "[dry-run] mv \"$src\" \"$dest\""
    else
      mv "$src" "$dest"
    fi
    moved=$((moved + 1))
  done < <(find "$REPO_DIR/tmp" -mindepth 2 -type f \( -iname '*.pdf' \) -print0)
  log "Moved ${moved} buffer PDF(s) into tmp/."
}

# qpdf exits 0 on success and 3 when the PDF is usable but has warnings
# such as xref entries with offset 0. Treat both as success.
pdf_page_count() {
  local pdf_path="$1"
  local pages status=0
  pages="$(qpdf --show-npages "$pdf_path" 2>/dev/null)" || status=$?
  if [[ "$pages" =~ ^[1-9][0-9]*$ ]] && (( status == 0 || status == 3 )); then
    printf '%s' "$pages"
    return 0
  fi
  return 1
}

# Rewrite a damaged but readable PDF so later splits do not stop on warnings.
repair_pdf_structure() {
  local pdf_path="$1"
  local repaired check_status=0 rewrite_status=0

  qpdf --check "$pdf_path" >/dev/null 2>&1 || check_status=$?
  if (( check_status == 0 )); then
    return 0
  fi
  if ! pdf_page_count "$pdf_path" >/dev/null; then
    echo "ERROR: qpdf cannot read $pdf_path" >&2
    return 1
  fi

  repaired="${pdf_path}.repaired.pdf"
  rm -f "$repaired"
  log "Repairing PDF structure: $(basename "$pdf_path")"
  qpdf "$pdf_path" "$repaired" >/dev/null 2>&1 || rewrite_status=$?
  if (( rewrite_status != 0 && rewrite_status != 3 )) || [[ ! -s "$repaired" ]]; then
    rm -f "$repaired"
    echo "ERROR: qpdf could not repair $pdf_path" >&2
    return 1
  fi
  mv -f "$repaired" "$pdf_path"
}

split_pdf() {
  local pdf_path="$1"
  local output_dir="$2"
  local tmp_split page_count split_status=0

  mkdir -p "$output_dir"
  tmp_split="$(mktemp -d "${REPO_DIR}/tmp/qpdf-split.XXXXXX")"

  # qpdf copies each page with only the objects that page needs.
  # Rewriting pages through HexaPDF or PyMuPDF can embed the whole book
  # into every page file.
  qpdf --split-pages=1 "$pdf_path" "$tmp_split/page.pdf" || split_status=$?
  if (( split_status != 0 && split_status != 3 )); then
    rm -rf "$tmp_split"
    echo "ERROR: qpdf could not split $pdf_path" >&2
    return 1
  fi
  if (( split_status == 3 )); then
    log "qpdf split $(basename "$pdf_path") with warnings; keeping the page files."
  fi

  local rename_status=0
  python3 - "$tmp_split" "$output_dir" <<'PY' || rename_status=$?
import os
import re
import sys

src_dir, dest_dir = sys.argv[1], sys.argv[2]
moved = 0
for name in os.listdir(src_dir):
    match = re.match(r"page-0*([0-9]+)\.pdf$", name, flags=re.I)
    if not match:
        continue
    page_number = int(match.group(1))
    os.replace(
        os.path.join(src_dir, name),
        os.path.join(dest_dir, f"{page_number}.pdf"),
    )
    print(f"Created {page_number}.pdf")
    moved += 1
if moved == 0:
    raise SystemExit("qpdf produced no page PDFs")
print(f"Done! {moved} pages created.")
PY
  rm -rf "$tmp_split"
  return "$rename_status"
}

compress_pdf() {
  local pdf_path="$1"
  local original_size quality compressed_path compressed_size
  original_size="$(stat -c '%s' "$pdf_path")"
  if (( original_size <= MAX_PAGE_BYTES )); then
    return 0
  fi

  log "Oversized page: $pdf_path ($(awk -v s="$original_size" 'BEGIN { printf "%.2f MB", s/1024/1024 }'))"
  for quality in /prepress /printer /ebook /screen; do
    compressed_path="${pdf_path}.compressed_${quality#/}.pdf"
    rm -f "$compressed_path"
    log "Trying Ghostscript ${quality}"
    if ! gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS="$quality" \
      -dNOPAUSE -dBATCH -sOutputFile="$compressed_path" "$pdf_path" >/dev/null; then
      rm -f "$compressed_path"
      continue
    fi
    if [[ ! -f "$compressed_path" ]]; then
      continue
    fi
    compressed_size="$(stat -c '%s' "$compressed_path")"
    if (( compressed_size >= original_size )); then
      rm -f "$compressed_path"
      continue
    fi
    if (( compressed_size <= MAX_PAGE_BYTES )); then
      mv -f "$compressed_path" "$pdf_path"
      log "Compressed to $(awk -v s="$compressed_size" 'BEGIN { printf "%.2f MB", s/1024/1024 }')"
      return 0
    fi
    original_size="$compressed_size"
    mv -f "$compressed_path" "$pdf_path"
  done

  original_size="$(stat -c '%s' "$pdf_path")"
  if (( original_size > MAX_PAGE_BYTES )); then
    log "ERROR: could not compress below 90 MB: $pdf_path"
    return 1
  fi
}

compress_book_pages() {
  local output_dir="$1"
  local page
  while IFS= read -r -d '' page; do
    compress_pdf "$page" || return 1
  done < <(find "$output_dir" -type f -iname '*.pdf' -print0)
}

bytes_to_mb() {
  awk -v b="$1" 'BEGIN { printf "%.2f", b / 1024 / 1024 }'
}

# Build the smallest usable full-book PDF for size comparison.
# Keep the cleaned original when it already beats the split total and is
# under 90 MB. Otherwise try Ghostscript until the full book is smaller
# than the split pages or no further reduction is possible.
prepare_full_book_candidate() {
  local src="$1"
  local dest="$2"
  local split_bytes="$3"
  local quality current_size

  cp -f "$src" "$dest"
  current_size="$(stat -c '%s' "$dest")"

  if (( current_size > MAX_PAGE_BYTES )); then
    log "Full book is $(bytes_to_mb "$current_size") MB; compressing so a single file can stay under 90 MB."
    compress_pdf "$dest" || true
    current_size="$(stat -c '%s' "$dest")"
  fi

  if (( current_size < split_bytes && current_size <= MAX_PAGE_BYTES )); then
    return 0
  fi

  log "Trying Ghostscript on the full book so it can be compared with the split pages."
  for quality in /prepress /printer /ebook /screen; do
    shrink_pdf_to_quality "$dest" "$quality" || true
    current_size="$(stat -c '%s' "$dest")"
    log "Full book after ${quality}: $(bytes_to_mb "$current_size") MB"
    if (( current_size < split_bytes && current_size <= MAX_PAGE_BYTES )); then
      return 0
    fi
  done
}

# Keep the original book as one file whenever GitHub can store it.
# This avoids writing hundreds of page PDFs for a book that is already small
# enough, which is what inflated AI_Agents_and_Harnesses from 79 MB to 19.8 GB.
store_full_book_if_github_allows() {
  local pdf_path="$1"
  local output_dir="$2"
  local book_path size

  mkdir -p "$output_dir"
  book_path="$output_dir/book.pdf"
  cp -f "$pdf_path" "$book_path"
  size="$(stat -c '%s' "$book_path")"

  if (( size > MAX_PAGE_BYTES )); then
    log "Full book is $(bytes_to_mb "$size") MB; compressing before deciding whether to split."
    compress_pdf "$book_path" || true
    size="$(stat -c '%s' "$book_path")"
  fi

  if (( size > 0 && size <= MAX_PAGE_BYTES )); then
    log "Keeping full book as book.pdf ($(bytes_to_mb "$size") MB). Skipping page split."
    return 0
  fi

  log "Full book is still $(bytes_to_mb "$size") MB, over the 90 MB GitHub file limit. Splitting pages."
  rm -f "$book_path"
  return 1
}

# qpdf page files repeat fonts, headers, and xref tables, so a small
# many-page book can exceed 5x the source without copying the whole book
# into every page. Refuse the earlier failure mode: each page nearly as
# large as the source, or a split that is both far larger and already
# hundreds of megabytes.
ensure_split_not_inflated() {
  local pdf_path="$1"
  local output_dir="$2"
  local source_bytes split_bytes page_count largest_page median_page
  local inflated=0
  local reason=""
  local runaway_bytes=$((250 * 1024 * 1024))

  source_bytes="$(stat -c '%s' "$pdf_path")"
  split_bytes="$(dir_bytes "$output_dir")"
  read -r page_count largest_page median_page < <(
    python3 - "$output_dir" <<'PY'
import os
import sys

root = sys.argv[1]
sizes = []
for name in os.listdir(root):
    if name.lower().endswith(".pdf") and name.lower() != "book.pdf":
        sizes.append(os.path.getsize(os.path.join(root, name)))
if not sizes:
    print("0 0 0")
else:
    sizes.sort()
    print(len(sizes), sizes[-1], sizes[len(sizes) // 2])
PY
  )

  if (( source_bytes > 0 && split_bytes > source_bytes * 5 )); then
    log "Split pages are $(bytes_to_mb "$split_bytes") MB from a $(bytes_to_mb "$source_bytes") MB source across ${page_count} pages."
  fi

  if (( page_count >= 3 && source_bytes > 0 && median_page > source_bytes / 2 )); then
    inflated=1
    reason="median page is $(bytes_to_mb "$median_page") MB, more than half the source $(bytes_to_mb "$source_bytes") MB"
  elif (( source_bytes > 0 && split_bytes > source_bytes * 5 && split_bytes > runaway_bytes )); then
    inflated=1
    reason="split pages are $(bytes_to_mb "$split_bytes") MB, more than 5x the source $(bytes_to_mb "$source_bytes") MB and over 250 MB"
  fi

  if (( inflated )); then
    echo "ERROR: ${reason}." >&2
    echo "Refusing to keep inflated page files for ${pdf_path}." >&2
    find "$output_dir" -type f -iname '*.pdf' ! -name 'book.pdf' -delete
    exit 1
  fi
}

split_book_to_pages() {
  local pdf_path="$1"
  local output_dir="$2"

  repair_pdf_structure "$pdf_path"
  split_pdf "$pdf_path" "$output_dir"
  log "Split pages total after qpdf: $(bytes_to_mb "$(dir_bytes "$output_dir")") MB"
  log "Source PDF: $(bytes_to_mb "$(stat -c '%s' "$pdf_path")") MB"
  ensure_split_not_inflated "$pdf_path" "$output_dir"
  compress_book_pages "$output_dir"
  rm -f "$output_dir/book.pdf"
}

split_existing_full_books() {
  local book_dir book_pdf converted=0

  [[ -d "$REPO_DIR/books/visual-books" ]] || return 0
  log "Splitting any existing book.pdf folders into page PDFs."

  for book_dir in "$REPO_DIR/books/visual-books"/*; do
    [[ -d "$book_dir" ]] || continue
    book_pdf="$book_dir/book.pdf"
    [[ -f "$book_pdf" ]] || continue

    if [[ -f "$book_dir/1.pdf" ]]; then
      log "Removing leftover book.pdf from $(basename "$book_dir")"
      if (( ! DRY_RUN )); then
        rm -f "$book_pdf"
      fi
      converted=1
      continue
    fi

    log "Splitting existing full book: $(basename "$book_dir")"
    if (( DRY_RUN )); then
      log "[dry-run] split $book_pdf into page PDFs"
      converted=1
      continue
    fi

    if ! pdf_page_count "$book_pdf" >/dev/null; then
      echo "ERROR: $(basename "$book_dir")/book.pdf is not a valid PDF; skipped." >&2
      continue
    fi

    split_book_to_pages "$book_pdf" "$book_dir"
    converted=1
  done

  if (( converted && ! DRY_RUN )); then
    git_commit_push "Split existing full books into page PDFs"
  fi
}

# Keep split pages only when they are smaller than the compressed full book,
# or when the full book cannot be stored as one GitHub file under 90 MB.
prefer_smaller_full_book() {
  local pdf_path="$1"
  local output_dir="$2"
  local split_bytes full_path full_bytes

  split_bytes="$(dir_bytes "$output_dir")"
  full_path="${REPO_DIR}/tmp/.fullbook_compare.pdf"
  rm -f "$full_path"

  log "Split pages total: $(bytes_to_mb "$split_bytes") MB"
  prepare_full_book_candidate "$pdf_path" "$full_path" "$split_bytes"
  full_bytes="$(stat -c '%s' "$full_path")"
  log "Compressed full book: $(bytes_to_mb "$full_bytes") MB"

  if (( full_bytes > 0 && full_bytes < split_bytes && full_bytes <= MAX_PAGE_BYTES )); then
    log "Keeping compressed full book because $(bytes_to_mb "$full_bytes") MB is smaller than split pages $(bytes_to_mb "$split_bytes") MB."
    find "$output_dir" -type f -iname '*.pdf' -delete
    mv -f "$full_path" "$output_dir/book.pdf"
    return 0
  fi

  if (( full_bytes > MAX_PAGE_BYTES )); then
    log "Keeping split pages because the full book is still $(bytes_to_mb "$full_bytes") MB, over the 90 MB GitHub file limit."
  else
    log "Keeping split pages because $(bytes_to_mb "$split_bytes") MB is smaller than or equal to the full book $(bytes_to_mb "$full_bytes") MB."
  fi
  rm -f "$full_path"
}

shrink_pdf_to_quality() {
  local pdf_path="$1"
  local quality="$2"
  local compressed_path compressed_size original_size
  original_size="$(stat -c '%s' "$pdf_path")"
  compressed_path="${pdf_path}.shrunk.pdf"
  rm -f "$compressed_path"
  if ! gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS="$quality" \
    -dNOPAUSE -dBATCH -sOutputFile="$compressed_path" "$pdf_path" >/dev/null; then
    rm -f "$compressed_path"
    return 1
  fi
  compressed_size="$(stat -c '%s' "$compressed_path")"
  if (( compressed_size > 0 && compressed_size < original_size )); then
    mv -f "$compressed_path" "$pdf_path"
    return 0
  fi
  rm -f "$compressed_path"
  return 1
}

# Shrink the largest pages until the book folder is under the 9 GB cap.
shrink_book_under_cap() {
  local output_dir="$1"
  local quality page current
  for quality in /ebook /screen; do
    current="$(dir_bytes "$output_dir")"
    if (( current < MAX_REPO_BYTES )); then
      return 0
    fi
    log "Shrinking ${output_dir} from $(bytes_to_gb "$current") GB with Ghostscript ${quality}"
    if [[ -f "$output_dir/book.pdf" ]]; then
      shrink_pdf_to_quality "$output_dir/book.pdf" "$quality" || true
      continue
    fi
    while IFS= read -r page; do
      current="$(dir_bytes "$output_dir")"
      if (( current < MAX_REPO_BYTES )); then
        return 0
      fi
      shrink_pdf_to_quality "$page" "$quality" || true
    done < <(find "$output_dir" -type f -iname '*.pdf' -printf '%s %p\n' | sort -nr | awk '{print $2}')
  done
  current="$(dir_bytes "$output_dir")"
  (( current < PAGES_HARD_BYTES ))
}

append_uploaded_book() {
  local stem="$1"
  local pages_url="https://${GITHUB_OWNER}.github.io/${REPO_NAME}/books/visual-books/${stem}"
  local viewer_path="${REPO_NAME}/books/visual-books/${stem}"
  local viewer_url="https://${GITHUB_OWNER}.github.io/visual-book/pages/dual_pdf_viewer.html?book=${viewer_path}"
  local json_line

  mkdir -p "$REPO_DIR/uploaded_books" "$LIST_DIR"

  grep -qxF "$stem" "$REPO_DIR/uploaded_books/${REPO_NAME}.txt" 2>/dev/null || printf '%s\n' "$stem" >> "$REPO_DIR/uploaded_books/${REPO_NAME}.txt"
  grep -qxF "$stem" "$LIST_DIR/${REPO_NAME}.txt" 2>/dev/null || printf '%s\n' "$stem" >> "$LIST_DIR/${REPO_NAME}.txt"
  grep -qxF "$viewer_path" "$LIST_DIR/visual_book_paths.txt" 2>/dev/null || printf '%s\n' "$viewer_path" >> "$LIST_DIR/visual_book_paths.txt"
  grep -qxF "$pages_url" "$LIST_DIR/github_pages_urls.txt" 2>/dev/null || printf '%s\n' "$pages_url" >> "$LIST_DIR/github_pages_urls.txt"
  grep -qxF "$REPO_NAME	$stem	$viewer_path	$viewer_url" "$LIST_DIR/uploaded_books.tsv" 2>/dev/null || printf '%s\t%s\t%s\t%s\n' "$REPO_NAME" "$stem" "$viewer_path" "$viewer_url" >> "$LIST_DIR/uploaded_books.tsv"

  json_line="$(python3 - "$REPO_NAME" "$stem" "$viewer_path" "$pages_url" "$viewer_url" <<'PY'
import json, sys
repo, stem, viewer_path, pages_url, viewer_url = sys.argv[1:]
print(json.dumps({
    "repo": repo,
    "folder": stem,
    "visual_book_path": viewer_path,
    "github_pages_url": pages_url,
    "visual_book_viewer": viewer_url,
}, ensure_ascii=False))
PY
)"
  printf '%s\n' "$json_line" >> "$LIST_DIR/uploaded_books.jsonl"
  write_visual_book_snippets
}

write_visual_book_snippets() {
  python3 - "$LIST_DIR" <<'PY'
import json, os, sys
from collections import defaultdict

list_dir = sys.argv[1]
jsonl = os.path.join(list_dir, "uploaded_books.jsonl")
rows = []
if os.path.exists(jsonl):
    with open(jsonl, encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line:
                rows.append(json.loads(line))

by_repo = defaultdict(list)
seen = set()
unique = []
for row in rows:
    key = (row["repo"], row["folder"])
    if key in seen:
        continue
    seen.add(key)
    unique.append(row)
    by_repo[row["repo"]].append(row["folder"])

with open(os.path.join(list_dir, "uploaded_books.json"), "w", encoding="utf-8") as fh:
    json.dump(unique, fh, indent=2, ensure_ascii=False)
    fh.write("\n")

js_path = os.path.join(list_dir, "visual_book_file_lists.js")
with open(js_path, "w", encoding="utf-8") as fh:
    fh.write("// Generated by split_and_upload.sh for visual-book\n")
    for repo in sorted(by_repo, key=lambda name: int(name.replace("books", "") or 0)):
        fh.write(f"const {repo}Files = [\n")
        for folder in by_repo[repo]:
            fh.write(f'  "{folder}.pdf",\n')
        fh.write("];\n\n")
        fh.write(f"const {repo}Books = {repo}Files.map(\n")
        fh.write("  (fileName) =>\n")
        fh.write(f"    `https://hemachandranss.github.io/{repo}/books/visual-books/${{fileName.replace(/\\.pdf$/, \"\")}}`\n")
        fh.write(");\n\n")

cards_path = os.path.join(list_dir, "visual_book_cards.html")
with open(cards_path, "w", encoding="utf-8") as fh:
    fh.write("<!-- Generated by split_and_upload.sh for visual-book -->\n")
    for row in unique:
        title = row["folder"].replace("_", " ")
        fh.write(
            f'<a class="card" href="dual_pdf_viewer.html?book={row["visual_book_path"]}" target="_blank">\n'
            f'    <h2 class="card-title">{title}</h2>\n'
            f"</a>\n"
        )
PY
}

git_commit_push() {
  local message="$1"
  if (( DRY_RUN )); then
    log "[dry-run] git add/commit/push: $message"
    return 0
  fi
  git -C "$REPO_DIR" add books/visual-books/
  if git -C "$REPO_DIR" diff --cached --quiet; then
    log "No staged book changes to commit."
    return 0
  fi
  git -C "$REPO_DIR" commit -m "$message"
  git -C "$REPO_DIR" push origin HEAD:main
}

publish_github_pages() {
  local repo="$1"
  if (( DRY_RUN )); then
    log "[dry-run] publish GitHub Pages from ${repo} main"
    return 0
  fi

  if gh api "repos/${GITHUB_OWNER}/${repo}/pages" >/dev/null 2>&1; then
    gh api --method PUT "repos/${GITHUB_OWNER}/${repo}/pages" \
      -f "source[branch]=main" -f "source[path]=/" >/dev/null || true
    log "GitHub Pages source set to ${repo} main."
  else
    gh api --method POST "repos/${GITHUB_OWNER}/${repo}/pages" \
      -f "source[branch]=main" -f "source[path]=/" >/dev/null
    log "Enabled GitHub Pages for ${repo} from main."
  fi

  if gh api --method POST "repos/${GITHUB_OWNER}/${repo}/pages/builds" >/dev/null 2>&1; then
    log "Requested GitHub Pages build for ${repo}."
  else
    log "GitHub Pages build request skipped or already running for ${repo}."
  fi
  log "Pages URL: https://${GITHUB_OWNER}.github.io/${repo}/"
}

enable_github_pages() {
  publish_github_pages "$1"
}

ensure_origin() {
  if git -C "$REPO_DIR" remote get-url origin >/dev/null 2>&1; then
    return 0
  fi
  git -C "$REPO_DIR" remote add origin "https://github.com/${GITHUB_OWNER}/${REPO_NAME}.git"
}

cleanup_filled_repo() {
  log "Removing splitter and tmp from filled repo ${REPO_NAME}."
  if (( DRY_RUN )); then
    log "[dry-run] git rm split scripts, rm -rf tmp, commit cleanup"
    return 0
  fi
  rm -rf "$REPO_DIR/tmp"
  git -C "$REPO_DIR" rm -f --ignore-unmatch split_pdf_per_page.rb split_and_upload.sh README.md SPLIT_AND_UPLOAD.md || true
  git -C "$REPO_DIR" add -u
  if [[ -d "$REPO_DIR/uploaded_books" ]]; then
    git -C "$REPO_DIR" add uploaded_books || true
  fi
  if ! git -C "$REPO_DIR" diff --cached --quiet; then
    git -C "$REPO_DIR" commit -m "Move splitter and tmp to next books repo"
    git -C "$REPO_DIR" push origin HEAD:main
  fi
  publish_github_pages "$REPO_NAME"
}

remove_local_filled_repo() {
  local filled_dir="$1"
  local filled_name
  filled_name="$(basename "$filled_dir")"

  if [[ ! "$filled_name" =~ ^books([0-9]+)$ ]]; then
    echo "Refusing to remove unexpected directory: $filled_dir" >&2
    return 1
  fi
  if [[ "$filled_dir" == "$REPO_DIR" ]]; then
    echo "Refusing to remove the active repo: $filled_dir" >&2
    return 1
  fi
  if (( DRY_RUN )); then
    log "[dry-run] remove local filled repo $filled_dir"
    return 0
  fi
  if [[ ! -d "$filled_dir" ]]; then
    log "Local filled repo already removed: $filled_dir"
    return 0
  fi

  if [[ -d "$filled_dir/.git" ]]; then
    git -C "$filled_dir" fetch origin main >/dev/null 2>&1 || true
    if [[ -n "$(git -C "$filled_dir" status --porcelain)" ]]; then
      echo "ERROR: $filled_name has uncommitted changes; local folder was kept." >&2
      return 1
    fi
    if [[ "$(git -C "$filled_dir" rev-parse HEAD)" != "$(git -C "$filled_dir" rev-parse origin/main)" ]]; then
      echo "ERROR: $filled_name is not fully pushed; local folder was kept." >&2
      return 1
    fi
  fi

  log "Removing local filled repo ${filled_dir}"
  log "GitHub repo https://github.com/${GITHUB_OWNER}/${filled_name} stays published."
  rm -rf "$filled_dir"
}

create_next_repo() {
  local next_number=$((REPO_NUMBER + 1))
  local next_name="books${next_number}"
  local next_dir="${BOOKS_PARENT}/${next_name}"
  local remaining_pdf split_dir

  hr
  log "Repo ${REPO_NAME} is at $(bytes_to_gb "$(repo_used_bytes)") GB."
  log "Creating ${next_name} and moving remaining books."
  hr

  if (( DRY_RUN )); then
    log "[dry-run] create ${next_dir}, gh repo create ${GITHUB_OWNER}/${next_name}"
    log "[dry-run] move split_and_upload.sh, split_pdf_per_page.rb, and SPLIT_AND_UPLOAD.md to ${next_name}"
    log "[dry-run] publish ${REPO_NAME} main, then remove local ${REPO_DIR}"
    return 0
  fi

  mkdir -p "$next_dir/tmp" "$next_dir/books/visual-books" "$next_dir/uploaded_books"

  if [[ -d "$REPO_DIR/tmp" ]]; then
    # Remaining source PDFs, including buffer subdirectories.
    find "$REPO_DIR/tmp" -mindepth 1 -maxdepth 1 -exec mv {} "$next_dir/tmp/" \;
  fi

  # Uncommitted split folders must not be added to the filled repo.
  if [[ -d "$REPO_DIR/books/visual-books" ]]; then
    local book_dir book_name
    for book_dir in "$REPO_DIR/books/visual-books"/*; do
      [[ -d "$book_dir" ]] || continue
      book_name="$(basename "$book_dir")"
      if [[ -z "$(git -C "$REPO_DIR" ls-files "books/visual-books/${book_name}")" ]]; then
        log "Moving uncommitted split ${book_name} to ${next_name}"
        mv "$book_dir" "$next_dir/books/visual-books/"
      fi
    done
  fi

  # Keep splitter files local: move them to the next repo, do not commit them.
  for split_dir in split_pdf_per_page.rb split_and_upload.sh .gitignore README.md SPLIT_AND_UPLOAD.md; do
    if [[ -e "$REPO_DIR/$split_dir" ]]; then
      mv "$REPO_DIR/$split_dir" "$next_dir/$split_dir"
      log "Moved ${split_dir} to ${next_name}"
    fi
  done
  chmod +x "$next_dir/split_and_upload.sh" 2>/dev/null || true

  for split_dir in split_pdf_per_page.rb split_and_upload.sh SPLIT_AND_UPLOAD.md; do
    if [[ ! -e "$next_dir/$split_dir" ]]; then
      echo "ERROR: ${split_dir} was not transferred to ${next_dir}" >&2
      exit 1
    fi
  done

  if [[ -d "$REPO_DIR/uploaded_books" ]]; then
    cp -a "$REPO_DIR/uploaded_books/." "$next_dir/uploaded_books/" || true
  fi

  if [[ ! -d "$next_dir/.git" ]]; then
    git -C "$next_dir" init -b main
  fi

  if ! gh repo view "${GITHUB_OWNER}/${next_name}" >/dev/null 2>&1; then
    gh repo create "${GITHUB_OWNER}/${next_name}" --public --description "${next_name} visual books"
  fi

  if ! git -C "$next_dir" remote get-url origin >/dev/null 2>&1; then
    git -C "$next_dir" remote add origin "https://github.com/${GITHUB_OWNER}/${next_name}.git"
  fi

  cat > "$next_dir/README.md" <<EOF
# ${next_name}

See [SPLIT_AND_UPLOAD.md](SPLIT_AND_UPLOAD.md) for how to place PDFs, run the
upload script, and continue in the next repo.
EOF

  git -C "$next_dir" add README.md .gitignore uploaded_books 2>/dev/null || true
  if ! git -C "$next_dir" diff --cached --quiet; then
    git -C "$next_dir" commit -m "Start ${next_name}"
  fi
  git -C "$next_dir" push -u origin main
  publish_github_pages "$next_name"

  cleanup_filled_repo

  local filled_dir="$REPO_DIR"
  REPO_DIR="$next_dir"
  REPO_NAME="$next_name"
  REPO_NUMBER="$next_number"
  cd "$REPO_DIR"
  log "Switched to ${REPO_DIR}"
  remove_local_filled_repo "$filled_dir"
}

maybe_rollover_before_book() {
  local used
  used="$(repo_used_bytes)"
  size_report
  log "Current ${REPO_NAME} uploaded books size: $(bytes_to_gb "$used") GB (soft ${SOFT_REPO_GB} GB, cap ${MAX_REPO_GB} GB)"
  if (( used >= MAX_REPO_BYTES )); then
    create_next_repo
    return 0
  fi
  if (( used >= SOFT_REPO_BYTES )); then
    log "${REPO_NAME} has passed ${SOFT_REPO_GB} GB; continuing until ${MAX_REPO_GB} GB."
  fi
}

count_other_books() {
  local stem="$1"
  find "$REPO_DIR/books/visual-books" -mindepth 1 -maxdepth 1 -type d ! -name "$stem" | wc -l | tr -d '[:space:]'
}

move_book_to_next_repo() {
  local output_dir="$1"
  local pdf_path="$2"
  local next_number=$((REPO_NUMBER + 1))
  local next_name="books${next_number}"
  local next_dir="${BOOKS_PARENT}/${next_name}"

  mkdir -p "$next_dir/books/visual-books" "$next_dir/tmp"
  mv "$output_dir" "$next_dir/books/visual-books/"
  if [[ -f "$pdf_path" ]]; then
    mv "$pdf_path" "$next_dir/tmp/"
  fi
  create_next_repo
}

rollover_if_book_does_not_fit() {
  local output_dir="$1"
  local pdf_path="$2"
  local stem used book_bytes other_books
  stem="$(basename "$output_dir")"
  used="$(repo_used_bytes)"
  book_bytes="$(dir_bytes "$output_dir")"
  other_books="$(count_other_books "$stem")"

  log "Split size for ${stem}: $(bytes_to_gb "$book_bytes") GB"
  log "Other books already in ${REPO_NAME}: ${other_books}"

  # GitHub Pages fails at 10 GB. Keep every repo at 9 GB and move overflow
  # to the next repo. A single book may stay only if it is under 9 GB.
  if (( book_bytes >= MAX_REPO_BYTES )); then
    if (( other_books == 0 )); then
      log "Single book ${stem} is $(bytes_to_gb "$book_bytes") GB, over the ${MAX_REPO_GB} GB cap."
      log "Compressing this book so the repo stays under 10 GB for GitHub Pages."
      shrink_book_under_cap "$output_dir"
      book_bytes="$(dir_bytes "$output_dir")"
      used="$(repo_used_bytes)"
      if (( book_bytes < MAX_REPO_BYTES )); then
        log "Compressed ${stem} to $(bytes_to_gb "$book_bytes") GB."
        return 1
      fi
      if (( book_bytes < PAGES_HARD_BYTES )); then
        log "Keeping ${stem} as the only book in ${REPO_NAME} at $(bytes_to_gb "$book_bytes") GB."
        return 1
      fi
      echo "ERROR: ${stem} is $(bytes_to_gb "$book_bytes") GB after compression. GitHub Pages cannot deploy 10 GB or more." >&2
      return 1
    fi
    log "Single book ${stem} exceeds ${MAX_REPO_GB} GB. Moving it to the next repo."
    if (( DRY_RUN )); then
      return 0
    fi
    move_book_to_next_repo "$output_dir" "$pdf_path"
    return 0
  fi

  if (( used < MAX_REPO_BYTES )); then
    return 1
  fi

  if (( other_books == 0 )); then
    if (( used < PAGES_HARD_BYTES )); then
      log "Repo ${REPO_NAME} has only ${stem} at $(bytes_to_gb "$used") GB; keeping it under the 10 GB Pages limit."
      return 1
    fi
    echo "ERROR: ${REPO_NAME} is $(bytes_to_gb "$used") GB. GitHub Pages cannot deploy 10 GB or more." >&2
    return 1
  fi

  log "Adding this book would put ${REPO_NAME} at $(bytes_to_gb "$used") GB, over the ${MAX_REPO_GB} GB cap."
  if (( DRY_RUN )); then
    return 0
  fi

  move_book_to_next_repo "$output_dir" "$pdf_path"
  return 0
}

process_one_pdf() {
  local pdf_path="$1"
  local stem output_dir
  stem="$(safe_stem "$(basename "$pdf_path")")"
  output_dir="$REPO_DIR/books/visual-books/${stem}"

  hr
  log "PROCESSING: $(basename "$pdf_path")"
  log "Repo: ${REPO_NAME}"
  hr

  require_free_disk
  maybe_rollover_before_book
  pdf_path="$REPO_DIR/tmp/$(basename "$pdf_path")"
  if [[ -f "$pdf_path" ]]; then
    pdf_path="$(prepare_ocean_pdf "$pdf_path")"
  fi
  stem="$(safe_stem "$(basename "$pdf_path")")"
  output_dir="$REPO_DIR/books/visual-books/${stem}"

  if [[ -f "$output_dir/1.pdf" ]]; then
    log "Already processed: $stem"
    if (( ! DRY_RUN )); then
      rm -f "$output_dir/book.pdf"
      if [[ -z "$(git -C "$REPO_DIR" ls-files "books/visual-books/${stem}")" ]]; then
        log "Committing previously split book ${stem}"
        git_commit_push "Add ${stem}"
      fi
      if [[ -f "$pdf_path" ]]; then
        rm -f "$pdf_path"
      fi
    fi
    append_uploaded_book "$stem"
    return 0
  fi

  if [[ -f "$output_dir/book.pdf" ]]; then
    log "Existing folder has book.pdf; splitting it into page PDFs."
    if (( DRY_RUN )); then
      log "[dry-run] split $output_dir/book.pdf into page PDFs"
      return 0
    fi
    split_book_to_pages "$output_dir/book.pdf" "$output_dir"
    git_commit_push "Split ${stem} into page PDFs"
    append_uploaded_book "$stem"
    return 0
  fi

  if (( DRY_RUN )); then
    log "[dry-run] qpdf-split $pdf_path -> $output_dir/1.pdf, 2.pdf, ..., compress oversized pages, commit, push"
    return 0
  fi

  split_book_to_pages "$pdf_path" "$output_dir"

  if rollover_if_book_does_not_fit "$output_dir" "$pdf_path"; then
    output_dir="$REPO_DIR/books/visual-books/${stem}"
    pdf_path="$REPO_DIR/tmp/$(basename "$pdf_path")"
    git_commit_push "Add ${stem}"
    append_uploaded_book "$stem"
    rm -f "$pdf_path"
    BATCH_NUMBER=$((BATCH_NUMBER + 1))
    return 0
  fi

  git_commit_push "Add ${stem}"
  append_uploaded_book "$stem"
  rm -f "$pdf_path"
  log "Uploaded ${stem} to ${REPO_NAME}"
  log "GitHub repo size now: $(bytes_to_gb "$(github_repo_bytes)") GB"
  BATCH_NUMBER=$((BATCH_NUMBER + 1))
}

main() {
  require_tools
  cd "$REPO_DIR"
  ensure_origin

  hr
  log "Split and upload from ${REPO_DIR}"
  log "Place PDFs in tmp/ . Subdirectories are buffer only."
  hr

  record_existing_books
  split_existing_full_books

  local tmp_count buffer_count
  tmp_count="$(count_tmp_pdfs | tr -d '[:space:]')"
  buffer_count="$(count_buffer_pdfs | tr -d '[:space:]')"
  log "PDFs in tmp/: ${tmp_count}"
  log "PDFs in tmp buffer subdirectories: ${buffer_count}"

  if (( FROM_BUFFER )) || { (( tmp_count == 0 )) && (( buffer_count > 0 )); }; then
    log "Promoting buffer PDFs into tmp/."
    promote_buffer_pdfs
  fi

  remove_duplicate_tmp_pdfs
  prepare_tmp_ocean_pdfs
  remove_duplicate_tmp_pdfs

  if (( DRY_RUN )); then
    maybe_rollover_before_book
    while IFS= read -r -d '' pdf; do
      process_one_pdf "$pdf"
    done < <(list_pending_pdfs)
    write_visual_book_snippets
    log "Dry run complete."
    return 0
  fi

  local processed=0
  while IFS= read -r -d '' pdf; do
    process_one_pdf "$pdf"
    processed=$((processed + 1))
  done < <(list_tmp_pdfs)

  # If more PDFs remain in the buffer, keep going until tmp and buffer are empty
  # or the user only wanted the current tmp/ drop.
  if (( FROM_BUFFER )); then
    while (( "$(count_buffer_pdfs)" > 0 )); do
      promote_buffer_pdfs
      remove_duplicate_tmp_pdfs
      prepare_tmp_ocean_pdfs
      remove_duplicate_tmp_pdfs
      while IFS= read -r -d '' pdf; do
        process_one_pdf "$pdf"
        processed=$((processed + 1))
      done < <(list_tmp_pdfs)
    done
  fi

  write_visual_book_snippets
  publish_github_pages "$REPO_NAME"
  hr
  log "ALL PROCESSING COMPLETED"
  log "Processed books this run: ${processed}"
  log "Current repo: ${REPO_NAME} ($(bytes_to_gb "$(repo_used_bytes)") GB)"
  log "Uploaded book list for visual-book:"
  log "  ${LIST_DIR}/uploaded_books.json"
  log "  ${LIST_DIR}/visual_book_file_lists.js"
  log "  ${LIST_DIR}/visual_book_cards.html"
  log "  ${LIST_DIR}/visual_book_paths.txt"
  hr
}

main