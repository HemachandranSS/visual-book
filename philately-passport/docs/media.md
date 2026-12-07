# TN Philately Passport — media layout

Everything for this feature lives under **`philately-passport/`** (HTML, JS, progress JSON, trip media).

## Folder pattern

For destination **#5 Pulicat** (`05-pulicat`):

```
philately-passport/assets/media/family/me/05-pulicat/photos/1.jpg
philately-passport/assets/media/family/me/05-pulicat/videos/1.mp4
philately-passport/assets/media/family/me/05-pulicat/stamps/1.jpeg
philately-passport/assets/media/family/me/05-pulicat/photos-pdf/1.pdf
```

Raw WhatsApp / camera dumps (before curating):

```
philately-passport/assets/imports/Me/07-12-2026-Philatelic-Bureau-Anna-Road-HPO/
```

## Curate a trip

```bash
python3 scripts/organize_philately_trip.py \
  philately-passport/assets/imports/Me/07-12-2026-Philatelic-Bureau-Anna-Road-HPO \
  philately-passport/assets/media/family/me/02-anna-road \
  --front "WhatsApp Image 2026-12-07 at 9.33.56 PM.jpeg"
```

## Photos → PDF booklet

```bash
python3 scripts/philately_photos_to_pdf_book.py \
  philately-passport/assets/media/family/me/02-anna-road/photos \
  philately-passport/assets/media/family/me/02-anna-road/photos-pdf
```

## Destination list

`philately-passport/assets/js/data.js` — official booklet index (58 PPCs).

## Progress (JSON in git)

`philately-passport/assets/progress.json` — PPC collected, visit date, notes per person (`me`, `wife`, `child`).

Download from the hub after edits, replace that file, commit.

## Official scheme

[India Post TN Philately Passport](https://tamilnadupost.cept.gov.in/philatelic-bureaus.php) — ₹650, 58 pictorial cancellations.