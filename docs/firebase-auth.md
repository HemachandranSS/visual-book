# Firebase auth (static site, no custom backend)

> **Full record of Firebase / GCP setup:** see **[firebase-complete-setup.md](./firebase-complete-setup.md)** (project IDs, Console steps, rules, operations, links).

The site uses **Firebase Authentication** + **Firestore** `users/{uid}` for optional section access. New sign-ups are **approved by default** (`approved: true`). **Email/password** users must **verify email** before the site unlocks; Google users do not. Book URLs and indexes are unchanged; only the login gate is Firebase-based.

## One-time setup

1. [Firebase Console](https://console.firebase.google.com/) → Create project.
2. **Authentication** → Sign-in method → enable **Email/Password** and **Google**.
3. **Authentication** → **Settings** → **Authorized domains** → add `hemachandranss.github.io` and `localhost`.
4. **Firestore** → Create database (production mode). Deploy rules from `firebase/firestore.rules` (CLI or paste in Console → Rules).
5. **Project settings** → Your apps → Web app → copy config into `assets/firebase-config.js` (see `firebase-config.example.js`).

## User documents

On first sign-in (or email registration), the app creates `users/{uid}` with `approved: true`, `role: guest`, and profile fields: **fullName** (required), **phone**, **city** (optional).

**Sign in** and **Sign up** are separate screens (link at the bottom to switch). Sign up collects full name (required), phone, city, email, and password. **Sign in with Google** is only on the sign-in screen; **Sign up with Google** requires profile fields first. New Google users from sign-in alone are prompted on **Complete profile** once.

Admins control access on **Admin** (`pages/admin_users.html`):

| Field | Meaning |
|--------|---------|
| `approved` | Set `false` to deny access |
| `role` | `admin` = full access regardless of `sections` |
| `sections` | Empty array = guest default: visual, magazines, miscellaneous, upsc. Philately is off until an admin grants it. `["all"]` = every section. `["none"]` blocks every content section. |

Users still cannot change their own `role`, `approved`, or `sections`. Admins can update those three fields after the updated Firestore rules are published. An admin cannot remove their own admin role.

## Section names (pathname-based)

| Section | Typical paths |
|---------|----------------|
| `hub` | `index.html` (always available to approved users) |
| `visual` | `visual_index.html` |
| `magazines` | India/Business Today, Digit, EFY, etc. |
| `miscellaneous` | `miscellaneous_index.html` |
| `upsc` | `upsc_*.html` |
| `philately` | `philately-passport/` |
| `viewers` | `dual_pdf_viewer.html`, `single_pdf_viewer.html` (allowed if user has any content section or `viewers`) |

Sections a user cannot open are hidden on the hub. Opening a restricted section URL sends the user back to the hub.

## Limits

PDFs on `books1`, `books/books`, etc. remain **public URLs**. This gate protects the **navigation UI**, not direct PDF links.

## Optional: Firebase CLI

```bash
firebase init firestore   # point at firebase/firestore.rules
firebase deploy --only firestore:rules
```