# Why Bharat Matters — Tamil (விஸ்வாமித்ரா இந்தியா)

## English (already in catalog)

- `books17/books/visual-books/Why_Bharat_Matters_-_S_Jaishankar` — 214 pages

## Tamil (official translation)

- Rupa Publications, June 2024, ISBN **9789361565632**, ~248 pages
- There is no legal full PDF to scrape; use a copy you own (paperback scan or purchased ebook if you have rights to host it privately).

## Host Tamil pages on GitHub Pages

```bash
python3 scripts/prepare_bilingual_pdf_book.py \
  /path/to/tamil_why_bharat_matters.pdf \
  /path/to/books32-repo/books/visual-books/Why_Bharat_Matters_Tamil_-_S_Jaishankar
```

Push `books32`. The Miscellaneous page probes `…/1.pdf` and will show **Tamil** and **English & Tamil (paired)** cards automatically.

Paired mode uses the same page **number** on both sides; English (214) and Tamil (~248) pagination may not match line-for-line.

## Folder name

Use exactly: `Why_Bharat_Matters_Tamil_-_S_Jaishankar`  
(or change paths in `assets/why_bharat_tamil_cards.js`).