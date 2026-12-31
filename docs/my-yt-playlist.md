# My YT Playlist: Setup and Usage Guide

**My YT Playlist** is a page on your site that lists all your YouTube playlists. Only admins can see it.

## How it works

1. A script on your computer reads your playlists from YouTube.
2. The script locks (encrypts) the list and saves it in the project.
3. The page uses a secret key to unlock the list and show it.

The key is saved in Firestore, where only admins can read it. This keeps the playlist names private even though the GitHub repo is public.

## Files involved

| File | What it does |
|------|--------------|
| `pages/my_yt_playlist.html` | The page you open |
| `assets/my_yt_playlist.js` | Unlocks and displays the list |
| `assets/my_yt_playlists.enc.json` | The locked playlist list |
| `scripts/export_my_yt_playlists.py` | Creates the locked list |
| `firebase/firestore.rules` | Limits access to admins |
| `~/.my_yt_playlists.key` | The secret key, kept on your computer |

**Keep the key private.** Never put it in the project or share it.

## Part 1: One-time setup

### Step 1: Publish the Firestore rules

1. Open `firebase/firestore.rules` and copy everything in it.
2. Open the [Firestore rules editor](https://console.firebase.google.com/project/visual-book-18c28/firestore/databases/-default-/security/rules).
3. Replace the rules there with what you copied.
4. Click **Publish**.

### Step 2: Open the page

1. Start the site locally with `./start.sh`, or push your changes to GitHub.
2. Open the site and sign in with your admin account.
3. Click the **My YT Playlist** card on the home page.

### Step 3: Save the key

1. In a terminal, run:

   ```bash
   cat ~/.my_yt_playlists.key
   ```

2. Copy the line it prints.
3. Paste it into the **Playlist key** box on the page.
4. Click **Save key**.

Your playlists now appear. You don't need to enter the key again.

## Part 2: Refresh the list

Do this after you add, rename or delete playlists on YouTube.

### Step 1: Run the export

```bash
cd ~/Music/visual-book
python3 scripts/export_my_yt_playlists.py ~/Music/HemaChandran-Profile/Scripts/Python_Scripts/youtube-upload
```

The script prints how many playlists it saved.

### Step 2: Upload the change

```bash
git add assets/my_yt_playlists.enc.json
git commit -m "Update my YouTube playlists"
git push
```

### Step 3: Check the page

Wait a minute or two for GitHub Pages to update, then reload **My YT Playlist**. The date at the bottom of the page shows when the list was exported.

## Using the page

- School playlists are grouped by class. Everything else is under **Other playlists**.
- Type in the search box to find a playlist.
- Click a card to open that playlist on YouTube.
- Each card shows whether the playlist is private, public or unlisted. Use the dropdown to filter by visibility.

## Fixing problems

| Problem | What to do |
|---------|------------|
| The card is missing from the home page | Sign in with an account whose `role` is `admin` in Firestore. |
| "Publish the latest firebase/firestore.rules…" | Repeat Part 1, Step 1, then reload. |
| "That key does not unlock the playlist list." | Copy the key again with `cat ~/.my_yt_playlists.key`. |
| "Run scripts/export_my_yt_playlists.py first." | Run the export in Part 2, Step 1. |
| The export fails with `invalid_grant` | Your YouTube sign-in expired. Move `youtube_playlist_token.pickle` out of the `youtube-upload` folder, run your usual upload or share script to sign in again, then retry the export. |
| YouTube says the playlist doesn't exist | Sign in to YouTube with the account that owns the playlists. |
| New playlists don't show up | Repeat Part 2 and make sure the push finished. |

## If you lose the key

1. Run the export again. It creates a new key automatically.
2. Push the updated `assets/my_yt_playlists.enc.json`.
3. Open the page and enter the new key.
