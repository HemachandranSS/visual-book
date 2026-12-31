#!/usr/bin/env python3
"""Export private YouTube playlists for the admin-only "My YT Playlist" page.

Usage: python3 scripts/export_my_yt_playlists.py <folder containing youtube_playlist_token.pickle>

The repo is public, so the list is written encrypted (AES-256-GCM). The key stays
outside the repo and is entered once on the page, which stores it in Firestore.
"""
import base64
import json
import os
import pickle
import sys
from datetime import date
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from google.auth.transport.requests import Request
from googleapiclient.discovery import build

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "my_yt_playlists.enc.json"
KEY_FILE = Path.home() / ".my_yt_playlists.key"


def b64(raw):
    return base64.b64encode(raw).decode()


def load_key():
    if not KEY_FILE.exists():
        fd = os.open(KEY_FILE, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w") as f:
            f.write(b64(AESGCM.generate_key(bit_length=256)) + "\n")
    return base64.b64decode(KEY_FILE.read_text().strip())


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    token = Path(sys.argv[1]).expanduser() / "youtube_playlist_token.pickle"
    with token.open("rb") as f:
        creds = pickle.load(f)
    if not creds.valid:
        creds.refresh(Request())
    yt = build("youtube", "v3", credentials=creds)

    playlists, page = [], None
    while True:
        res = yt.playlists().list(
            part="snippet,status,contentDetails", mine=True, maxResults=50, pageToken=page
        ).execute()
        for p in res["items"]:
            if p["status"]["privacyStatus"] == "private":
                playlists.append({
                    "id": p["id"],
                    "title": p["snippet"]["title"],
                    "videos": p["contentDetails"]["itemCount"],
                })
        page = res.get("nextPageToken")
        if not page:
            break

    payload = json.dumps({"updated": date.today().isoformat(), "playlists": playlists},
                         ensure_ascii=False).encode()
    iv = os.urandom(12)
    cipher = AESGCM(load_key()).encrypt(iv, payload, None)
    OUT.write_text(json.dumps({"iv": b64(iv), "data": b64(cipher)}))
    print(f"Wrote {len(playlists)} private playlists (encrypted) to {OUT}")
    print(f"Key file: {KEY_FILE}")


if __name__ == "__main__":
    main()
