# Firebase auth (static site, no custom backend)

The site uses **Firebase Authentication** + **Firestore** `users/{uid}` for approval and optional section access. Book URLs and indexes are unchanged; only the login gate is Firebase-based.

## One-time setup

1. [Firebase Console](https://console.firebase.google.com/) → Create project.
2. **Authentication** → Sign-in method → enable **Email/Password** and **Google**.
3. **Authentication** → **Settings** → **Authorized domains** → add `hemachandranss.github.io` and `localhost`.
4. **Firestore** → Create database (production mode). Deploy rules from `firebase/firestore.rules` (CLI or paste in Console → Rules).
5. **Project settings** → Your apps → Web app → copy config into `assets/firebase-config.js` (see `firebase-config.example.js`).

## Approve users

After someone signs in the first time, a document `users/{uid}` is created with `approved: false`.

In **Firestore**, edit that document:

| Field | Meaning |
|--------|---------|
| `approved` | `true` to unlock the site |
| `role` | `admin` = full access regardless of `sections` |
| `sections` | Empty array = full access when approved. Or restrict, e.g. `["visual","magazines","upsc","philately","miscellaneous","hub"]`. Use `["all"]` for explicit full access. |

`admin` can set any fields via Console; clients cannot update their own doc (rules block writes after create).

## Section names (pathname-based)

| Section | Typical paths |
|---------|----------------|
| `hub` | `index.html` |
| `visual` | `visual_index.html` |
| `magazines` | India/Business Today, Digit, EFY, etc. |
| `miscellaneous` | `miscellaneous_index.html` |
| `upsc` | `upsc_*.html` |
| `philately` | `philately-passport/` |
| `viewers` | `dual_pdf_viewer.html`, `single_pdf_viewer.html` (allowed if user has any content section or `viewers`) |

## Limits

PDFs on `books1`, `books/books`, etc. remain **public URLs**. This gate protects the **navigation UI**, not direct PDF links.

## Optional: Firebase CLI

```bash
firebase init firestore   # point at firebase/firestore.rules
firebase deploy --only firestore:rules
```