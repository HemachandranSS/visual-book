# Split and upload books

This document lives in the current working `booksN` repo. When that repo fills
and the script creates the next repo, this file moves with the script.

## What to do next time

1. Put source PDF files **directly** in `tmp/`.
2. Leave `tmp` subdirectories as buffer only.
3. Run the script from the current repo:

```bash
cd /home/cipl1168/Music/books41
./split_and_upload.sh
```

If the PDFs are still inside `tmp` subfolders, run:

```bash
./split_and_upload.sh --from-buffer
```

Preview the plan without splitting, committing, or creating repos:

```bash
./split_and_upload.sh --dry-run
```

After rollover, the current repo name changes (`books42`, `books43`, and so on).
Always run the script from the **latest** local `booksN` folder. That folder
holds `split_and_upload.sh`, this document, `tmp/`, and the remaining PDFs.

## What the script does automatically

For each PDF in `tmp/`:

1. Remove duplicate PDFs in `tmp/`.
2. Rename `_OceanofPDF.com_BookName.pdf` to `BookName.pdf`.
3. Remove `OceanofPDF.com` watermarks from the source PDF.
4. Split the book with qpdf into `books/visual-books/<book-name>/1.pdf`, `2.pdf`, ...
   qpdf keeps shared images from being copied into every page file.
   If qpdf reports warnings such as objects with offset 0, the PDF is rewritten
   and then split. Warning-only qpdf exits are treated as success.
   A small many-page book can grow past 5x the source because each page file
   repeats fonts and headers. The script stops only if pages are nearly as
   large as the whole source, or if the split is both over 5x and over 250 MB.
5. Compress any page that is 90 MB or larger.
6. If an existing folder only contains `book.pdf`, split that file into page PDFs.
7. Commit and push the book to GitHub `main`.
8. Record the book in the uploaded-book lists used by `visual-book`.

Duplicates include the same filename after stripping `_OceanofPDF.com_`, copies
named like `Book (1).pdf`, identical file content, and PDFs that are already
uploaded in the current repo. The script keeps the cleaner filename and deletes
the extra copy.

## Size limits and rollover

GitHub Pages cannot deploy a site of **10 GB** or more.

- Soft warning: **8 GB**
- Repo cap: **9 GB** of uploaded content in `books/`
- Hard Pages limit: **10 GB**

The cap uses uploaded `books/` only. `tmp/` and `.git/` are not counted.

When the current repo reaches 9 GB:

1. Remaining PDFs, `tmp/`, the script, and this document move to the next repo.
2. The filled repo publishes `main` on GitHub Pages.
3. The filled **local** folder is removed after a clean, fully pushed state.
4. The GitHub repo stays published, for example
   `https://hemachandranss.github.io/books41/`.
5. Splitting continues in the new repo.

If one book's split would push the current repo over 9 GB, that book moves to
the next repo.

If one book's split is itself over 9 GB:

- If the current repo already has other books, that single book moves to the
  next repo.
- If the repo would contain only that book, the script compresses it so the
  repo stays under 9 GB, and under 10 GB for GitHub Pages.

## Files that move to the next repo

These working files always move with leftover books:

- `split_and_upload.sh`
- `split_pdf_per_page.rb`
- `SPLIT_AND_UPLOAD.md`
- `.gitignore`
- `README.md`
- `tmp/` and any remaining source PDFs
- `uploaded_books/`
- Any split folder that has not been committed yet

`split_and_upload.sh`, `split_pdf_per_page.rb`, and `SPLIT_AND_UPLOAD.md` stay
local. They are ignored by git and are not committed. After a repo is filled,
the script moves these three files into the next `booksN` folder before the
filled local folder is removed.

The filled GitHub repo keeps only the uploaded books.

## Uploaded-book lists for visual-book

After each run, use:

- `/home/cipl1168/Music/uploaded-books-lists/visual_book_file_lists.js`
- `/home/cipl1168/Music/uploaded-books-lists/visual_book_cards.html`
- `/home/cipl1168/Music/uploaded-books-lists/visual_book_paths.txt`
- `/home/cipl1168/Music/uploaded-books-lists/uploaded_books.json`

The same files are copied to:

- `/home/cipl1168/Music/visual-book/uploaded-books-lists/`

A viewer path looks like:

```text
books41/books/visual-books/Unity_in_Action_-_Joe_Hocking
```

## Requirements

- Run from a `booksN` directory.
- `git`, `gh`, `qpdf`, `python3` with PyMuPDF (`fitz`), and Ghostscript (`gs`)
  must be available.
- Keep at least 2 GB of free disk space.
- GitHub CLI must be logged in as `HemachandranSS`.
