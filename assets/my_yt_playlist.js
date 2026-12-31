(function () {
    const $ = (id) => document.getElementById(id);
    const status = $('ytStatus'), list = $('ytList'), search = $('ytSearch'), form = $('ytUnlock'), keyInput = $('ytKey'), privacy = $('ytPrivacy');
    const RULES_HINT = 'Publish the latest firebase/firestore.rules in the Firebase Console, then reload.';
    let ref = null, bundle = null, data = { playlists: [] };

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        return node;
    }
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

    function clean(raw) {
        if (!raw || !Array.isArray(raw.playlists)) throw new Error('The export has no playlist list.');
        const playlists = raw.playlists
            .filter((p) => p && /^[\w-]+$/.test(String(p.id)) && p.title)
            .map((p) => ({ id: String(p.id), title: String(p.title), videos: Number(p.videos) || 0, privacy: String(p.privacy || 'private') }));
        if (!playlists.length) throw new Error('No playlists found in the export.');
        return { updated: String(raw.updated || ''), playlists };
    }

    function classOf(title) {
        const m = title.match(/class\s*-?\s*0*(\d+)/i);
        return m ? Number(m[1]) : 0;
    }

    function render() {
        const q = search.value.trim().toLowerCase();
        const items = data.playlists.filter((p) => p.title.toLowerCase().includes(q) && (!privacy.value || p.privacy === privacy.value));
        $('count').textContent = plural(items.length, 'playlist');
        $('ytFooter').textContent = data.updated ? `List updated on ${data.updated}.` : '';
        const groups = new Map();
        items.forEach((p) => {
            const c = classOf(p.title);
            if (!groups.has(c)) groups.set(c, []);
            groups.get(c).push(p);
        });
        const keys = [...groups.keys()].sort((a, b) => (a || 99) - (b || 99));
        const sections = keys.map((c) => {
            const rows = groups.get(c);
            if (c) rows.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
            const s = el('section', 'section'), head = el('div', 'section-head'), grid = el('div', 'grid tb-grid');
            head.append(el('h2', 'section-title', c ? `Class ${c}` : 'Other playlists'), el('div', 'section-note', plural(rows.length, 'playlist')));
            rows.forEach((p) => {
                const a = el('a', 'card');
                a.href = 'https://www.youtube.com/playlist?list=' + encodeURIComponent(p.id);
                a.target = '_blank'; a.rel = 'noopener';
                a.append(el('h3', 'card-title', p.title), el('p', 'card-meta', `${plural(p.videos, 'video')} · ${p.privacy[0].toUpperCase()}${p.privacy.slice(1)}`));
                grid.append(a);
            });
            s.append(head, grid);
            return s;
        });
        if (!sections.length && data.playlists.length) sections.push(el('div', 'empty', 'No playlists match your search.'));
        list.replaceChildren(...sections);
    }

    const explain = (err, fallback) => (err.code === 'permission-denied' ? RULES_HINT : err.message || fallback);

    const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

    // Pull the 44-character key out of pasted text, ignoring quotes or a shell prompt.
    function normalizeKey(text) {
        const m = String(text).match(/[A-Za-z0-9+/]{43}=/);
        if (!m) throw new Error('That is not the playlist key. It is 44 characters long and ends with "=". Copy it with: cat ~/.my_yt_playlists.key');
        return m[0];
    }

    async function decrypt(key) {
        if (!window.crypto?.subtle) {
            throw new Error('Unlocking needs a secure address. Open this page at http://localhost:8000 or on the https site.');
        }
        let plain;
        try {
            const k = await crypto.subtle.importKey('raw', bytes(normalizeKey(key)), 'AES-GCM', false, ['decrypt']);
            plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(bundle.iv) }, k, bytes(bundle.data));
        } catch (err) {
            if (err.message.startsWith('That is not')) throw err;
            throw new Error('This key does not match the playlist list. Copy the current key with: cat ~/.my_yt_playlists.key');
        }
        return clean(JSON.parse(new TextDecoder().decode(plain)));
    }

    function askForKey(message) {
        status.textContent = message;
        form.hidden = false;
    }

    async function load() {
        if (ref || window.__visualBookAuthProfile?.role !== 'admin') return;
        ref = firebase.firestore().collection('adminData').doc('myYtPlaylists');
        try {
            const res = await fetch('../assets/my_yt_playlists.enc.json', { cache: 'no-store' });
            if (!res.ok) throw new Error('Run scripts/export_my_yt_playlists.py first.');
            bundle = await res.json();
            const snap = await ref.get();
            const saved = snap.exists ? snap.data() : {};
            if (saved.key) {
                try {
                    data = await decrypt(saved.key);
                    status.textContent = '';
                } catch (err) {
                    askForKey(err.message + ' Enter the current key from ~/.my_yt_playlists.key.');
                }
            } else {
                if (saved.playlists) data = clean(saved);
                if (!window.crypto?.subtle) throw new Error('Unlocking needs a secure address. Open this page at http://localhost:8000 or on the https site.');
                askForKey('One-time setup: paste the key from ~/.my_yt_playlists.key. Future exports will load automatically.');
            }
            render();
        } catch (err) {
            status.textContent = 'Could not load playlists. ' + explain(err, '');
        }
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!ref || !bundle) return;
        try {
            const key = normalizeKey(keyInput.value);
            const next = await decrypt(key);
            status.textContent = 'Saving…';
            await ref.set({ key });
            keyInput.value = '';
            form.hidden = true;
            data = next;
            status.textContent = '';
            render();
        } catch (err) {
            status.textContent = explain(err, 'Could not save the key.');
        }
    });
    search.addEventListener('input', render);
    privacy.addEventListener('change', render);
    window.addEventListener('visualbook-auth-ready', load);
    load();
})();
