# Firebase setup for visual-book (complete record)

This document records **what was configured in Firebase and Google Cloud** for the **visual-book** static site on GitHub Pages, how the repo uses it, and how to operate it day to day.

**Live site:** [https://hemachandranss.github.io/visual-book/](https://hemachandranss.github.io/visual-book/)

**Hosting:** GitHub Pages (`visual-book` repo). **Firebase Hosting was not enabled.**

---

## 1. Summary

| Item | Choice |
|------|--------|
| Firebase project display name | `visual-book` |
| Firebase / GCP project ID | `visual-book-18c28` |
| Billing plan | Spark (free) |
| Auth | Email/password + Google |
| Database | Cloud Firestore (production mode) |
| User approval | **Automatic** (`approved: true` on sign-up) |
| Registration data | `fullName` (required), `phone`, `city` (optional) |
| Custom backend | None (browser SDK only) |
| Book / PDF URLs | Unchanged; not protected by Firebase |

---

## 2. Firebase Console — what was done

### 2.1 Project

- Created Firebase project **visual-book** (linked Google Cloud project **visual-book-18c28**).

### 2.2 Authentication

**Path:** Build → Authentication

| Setting | Status |
|---------|--------|
| Email/Password provider | **Enabled** |
| Google provider | **Enabled** (support email configured for the project) |
| Authorized domains | **`hemachandranss.github.io`** added (plus defaults: `localhost`, `visual-book-18c28.firebaseapp.com`, etc.) |

**Not configured:** Phone, Apple, SMS MFA, Identity Platform upgrade.

**Email verification:** Email/password sign-ups receive a confirmation email (`sendEmailVerification`). The site unlocks only after the user clicks the link and `emailVerified` is true (use **I verified — continue** to reload). Google sign-in is not blocked. Optional: edit **Authentication → Templates → Email address verification**; ensure continue URL domain is authorized.

**Users:** Accounts appear under Authentication → Users (e.g. email `hchandranss@gmail.com` with UID `mhMgRitzwGcyvFQEW3Ljeu91VNp1`).

### 2.3 Web app registration

**Path:** Project settings (gear) → General → Your apps

| Setting | Value |
|---------|--------|
| App nickname | `visual-book-web` (typical) |
| App type | Web (`</>`) |
| Firebase Hosting at register time | **Skipped** (site stays on GitHub Pages) |

Web config was copied into the repo: **`assets/firebase-config.js`**.

| Config key | Value |
|------------|--------|
| `projectId` | `visual-book-18c28` |
| `authDomain` | `visual-book-18c28.firebaseapp.com` |
| `storageBucket` | `visual-book-18c28.firebasestorage.app` |
| `messagingSenderId` | `81518699554` |
| `appId` | `1:81518699554:web:79a206f21c7b60108ad67b` |
| `measurementId` | `G-3BHEHWH0LG` (Analytics; optional) |

Full `apiKey` lives only in **`assets/firebase-config.js`** in the repo (public by design for web apps).

### 2.4 Cloud Firestore

**Path:** Build → Firestore Database

| Setting | Status |
|---------|--------|
| Database created | **Yes** (production mode at creation) |
| Region | Chosen at create time (e.g. `asia-south1` — confirm in Console) |
| Security rules | **Published** from repo file **`firebase/firestore.rules`** |

**Not used:** Firebase Storage, Realtime Database, Cloud Functions for auth.

### 2.5 Not set up in Firebase

- Firebase Hosting  
- Cloud Functions (no custom claims / server-side admin)  
- App Check  
- Firebase Storage for PDFs  

---

## 3. Google Cloud Console (same project)

**Project:** `visual-book-18c28`  
**Credentials:** [APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials?project=visual-book-18c28)

| Resource | Purpose |
|----------|---------|
| **Browser key (auto created by Firebase)** | Used by web app; must allow requests from your site (HTTP referrers or “None” while testing) |
| **Web client (auto created by Google Service)** | OAuth for Google sign-in; **Authorized JavaScript origins** should include `https://hemachandranss.github.io` |
| **firebase-adminsdk service account** | For server/admin SDK; **not used** by this static site |

**Recommended referrer patterns** (if restricting the Browser key):

```text
https://hemachandranss.github.io/*
http://localhost/*
```

**API:** [Identity Toolkit API](https://console.cloud.google.com/apis/library/identitytoolkit.googleapis.com?project=visual-book-18c28) should be **enabled** (Firebase Auth depends on it).

**Wrong project:** Credentials in other GCP projects (e.g. `GoogleLearningSpace`) do **not** apply to this Firebase project.

---

## 4. Repo integration (visual-book)

No book links or `booksN` paths were changed—only auth assets and HTML script includes.

| File | Role |
|------|------|
| `assets/firebase-config.js` | Firebase web config (`window.FIREBASE_CONFIG`) |
| `assets/firebase-config.example.js` | Template for new clones |
| `assets/login.js` | Auth UI, Firestore user doc create/profile, page lock |
| `assets/login.css` | Sign-in / sign-up overlay styles |
| `pages/user_profile.html` | Profile page (name, email, phone, city only) |
| `pages/admin_users.html` | **Admin only** — set role, approval, and allowed sections |
| `assets/user_profile.js` | Fetches and renders own `users/{uid}` |
| `assets/admin_users.js` | Admin controls for role, approval, and sections |
| `assets/user_profile.css` / `admin_users.css` | Page layout |
| `firebase/firestore.rules` | Source of truth for Firestore security rules |
| `docs/firebase-auth.md` | Short operational reference |
| `docs/firebase-complete-setup.md` | This document |

**HTML:** Pages that gate the site load, in order:

```html
<link rel="stylesheet" href=".../login.css" />
<script src=".../firebase-config.js"></script>
<script src=".../login.js"></script>
```

Includes **index**, magazine/upsc/misc indexes, **philately-passport**, **dual_pdf_viewer**, **single_pdf_viewer**, etc.

**Path resolution for PDFs:** `assets/site_paths.js` (unchanged by Firebase; still handles `books/books`, `books17`, etc.).

---

## 5. User experience (sign-in vs sign-up)

### Sign in screen (default)

- Email + password → **Sign in with email**
- **Sign in with Google** (no extra profile fields)
- Link: **Don’t have an account? Sign up**

### Sign up screen

- Full name * (required), phone, city (optional), email, password (≥ 6 chars)
- **Create account** sends a **verification email**; user sees **Verify your email** until confirmed
- **Sign up with Google** (name required before Google on this screen) — no verification email
- Link: **Already have an account? Sign in**

### Verify email screen

- Shown for signed-in email/password users with `emailVerified === false`
- **Resend confirmation email**, **I verified — continue** (reloads Auth user), **Sign out**

### Complete profile

- Shown if user is authenticated but Firestore doc is missing **fullName** (e.g. first-time **Sign in with Google** without using Sign up flow)
- One-time save; rules allow a single **update** only to add profile fields when `fullName` was empty

### After successful auth + profile

- Overlay hides; **Profile** link and **Sign out** (top-right)
- **My profile** hub card → `pages/user_profile.html` (personal fields only)
- **Admin** link (top bar, `role: admin` only) → `pages/admin_users.html` (all Firestore user rows)
- Session persisted in browser (`LOCAL` persistence)

---

## 6. Firestore data model

**Collection:** `users`  
**Document ID:** Firebase Auth `uid`

| Field | Type | Set by | Notes |
|-------|------|--------|--------|
| `email` | string | App on create | Must match Auth token email |
| `fullName` | string | Sign-up / profile | Required, max 120 chars |
| `phone` | string | Sign-up / profile | Optional, max 20 chars |
| `city` | string | Sign-up / profile | Optional, max 80 chars |
| `role` | string | App on create | Default `guest`; set `admin` in Console for owners |
| `approved` | boolean | App on create | Default `true` (auto-approval) |
| `sections` | array | App on create | Default `[]` = full access when approved |
| `createdAt` | timestamp | App on create | Server timestamp |

**Admin changes** (block user, change `role` / `sections` / `approved`): only via **Firebase Console → Firestore** (client cannot update after profile is complete).

### Section-based access (optional)

If `sections` is non-empty and user is not `admin`, access depends on URL path (see `assets/login.js` → `inferPageSection`). Empty `sections` = all sections allowed.

| Section | Example paths |
|---------|----------------|
| `hub` | `index.html` |
| `visual` | `visual_index.html` |
| `magazines` | India/Business Today, Digit, EFY, … |
| `miscellaneous` | `miscellaneous_index.html` |
| `upsc` | `upsc_*.html` |
| `philately` | `philately-passport/` |
| `viewers` | `dual_pdf_viewer.html`, `single_pdf_viewer.html` |

---

## 7. Firestore security rules (summary)

**Source file:** `firebase/firestore.rules`  
**Must be published** in Console after any edit to that file.

| Operation | Who | Condition |
|-----------|-----|-----------|
| **read** | Signed-in user | Own `users/{uid}` only |
| **create** | Signed-in user | Own doc; fixed schema; `approved: true`, `role: guest`, profile fields valid |
| **update** | Signed-in user | Only if `fullName` missing/empty; can set name/phone/city; cannot change `role`/`approved`/`sections`/`email` |
| **delete** | Nobody | Denied |

---

## 8. Console quick links

| Task | URL |
|------|-----|
| Project overview | https://console.firebase.google.com/project/visual-book-18c28/overview |
| Auth users | https://console.firebase.google.com/project/visual-book-18c28/authentication/users |
| Authorized domains | https://console.firebase.google.com/project/visual-book-18c28/authentication/settings |
| Sign-in methods | https://console.firebase.google.com/project/visual-book-18c28/authentication/providers |
| Firestore data | https://console.firebase.google.com/project/visual-book-18c28/firestore/databases/-default-/data |
| Firestore rules | https://console.firebase.google.com/project/visual-book-18c28/firestore/databases/-default-/security/rules |
| GCP API credentials | https://console.cloud.google.com/apis/credentials?project=visual-book-18c28 |

---

## 9. Operations cheat sheet

### View who registered

1. **Authentication → Users** (login identifiers)  
2. **Firestore → `users`** (fullName, phone, city, approval flags)

### Make someone admin

Firestore → `users/{uid}` → set `role` to `admin`.

### Block someone

Firestore → `users/{uid}` → set `approved` to `false`.

### Limit to part of the site

Firestore → `users/{uid}` → set `sections` to e.g. `["visual","hub"]` or `["all"]`.

### After changing `firebase/firestore.rules` in git

1. Copy file contents into Console **Rules** editor  
2. **Publish**  
   Or: `firebase deploy --only firestore:rules` if CLI is configured.

### Deploy site changes

Push `visual-book` to GitHub; Pages serves updated `login.js` / `firebase-config.js`.

---

## 10. Security limitations (important)

1. **Direct PDF URLs** on `hemachandranss.github.io/books1/`, `books/books/`, etc. remain **public**. Firebase only gates HTML/JS pages that include `login.js`.  
2. **Open registration:** anyone who can sign up gets access unless you set `approved: false` or disable providers / remove sign-up UI.  
3. **API key** in `firebase-config.js` is visible in the browser; protection is **Firestore rules** + **Auth**, not hiding the key.  
4. **No server-side enforcement** of roles; determined users can bypass UI but not Firestore rules for writes.

---

## 11. Troubleshooting

| Symptom | Likely fix |
|---------|------------|
| “Firebase not configured” | Fill `assets/firebase-config.js`; push to GitHub |
| `auth/unauthorized-domain` | Add `hemachandranss.github.io` under Auth → Authorized domains |
| `400` on identitytoolkit | Check Browser API key referrers; enable Identity Toolkit API |
| Permission denied on sign-up | Publish latest `firebase/firestore.rules` (must include `fullName`) |
| Waiting for approval | Set `approved: true` on user doc (legacy) or deploy latest `login.js` (auto-approve) |
| Google works, email fails | Confirm Email/Password enabled; password ≥ 6 characters |

---

## 12. History / evolution (this project)

1. Replaced client-side password gate (`hema`) with Firebase Auth.  
2. Manual approval (`approved: false`) → **default approval** (`approved: true`).  
3. Added registration fields: **fullName, phone, city**.  
4. Split UI into separate **Sign in** and **Sign up** screens.  
5. Firestore rules updated for profile fields and one-time profile **update**.  

---

## 13. Optional next steps (not done)

- Firebase App Check against abuse  
- Disable public sign-up; invite-only  
- Cloud Function to email you on new `users` doc  
- Custom claims for roles (requires Functions + Admin SDK)  
- Move sensitive PDFs to Firebase Storage with `request.auth != null` rules  

---

*Last updated to match repo state: December 2026.*