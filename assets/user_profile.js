(function () {
    function formatTimestamp(value) {
        if (!value) return '—';
        try {
            if (typeof value.toDate === 'function') {
                return value.toDate().toLocaleString();
            }
            if (value instanceof Date) {
                return value.toLocaleString();
            }
        } catch {
            /* ignore */
        }
        return String(value);
    }

    function providerLabel(user) {
        if (!user || !user.providerData || !user.providerData.length) return '—';
        return user.providerData
            .map((p) => {
                if (p.providerId === 'google.com') return 'Google';
                if (p.providerId === 'password') return 'Email / password';
                return p.providerId;
            })
            .join(', ');
    }

    function sectionsHtml(data) {
        const sections = Array.isArray(data?.sections) ? data.sections : [];
        if (sections.includes('none') || (data?.sectionsRestricted === true && !sections.length)) {
            return '<span class="user-profile-chip">no content sections</span>';
        }
        if (sections.includes('all')) {
            return '<span class="user-profile-chip">all sections</span>';
        }
        if (!sections.length && data?.sectionsRestricted !== true) {
            return ['visual', 'kalvi', 'magazines', 'miscellaneous', 'upsc']
                .map((s) => `<span class="user-profile-chip">${escapeHtml(s)}</span>`)
                .join('');
        }
        return sections.map((s) => `<span class="user-profile-chip">${escapeHtml(s)}</span>`).join('');
    }

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function row(label, valueHtml) {
        return `<dt>${escapeHtml(label)}</dt><dd>${valueHtml}</dd>`;
    }

    function renderProfile(root, authUser, firestoreData) {
        const data = firestoreData || {};
        root.innerHTML = `
            <section class="user-profile-section">
                <h2>My details</h2>
                <dl class="user-profile-dl">
                    ${row('Full name', escapeHtml(data.fullName || '—'))}
                    ${row('Email', escapeHtml(data.email || authUser.email || '—'))}
                    ${row('Phone', escapeHtml(data.phone || '—'))}
                    ${row('City', escapeHtml(data.city || '—'))}
                    ${row('Role', escapeHtml(data.role || 'guest'))}
                    ${row('Access', data.approved === false ? 'blocked' : 'approved')}
                    ${row('Sections', sectionsHtml(data))}
                    ${row('Member since', formatTimestamp(data.createdAt))}
                </dl>
            </section>
        `;
    }

    function showState(root, kind, message) {
        root.innerHTML = `<div class="user-profile-card"><div class="user-profile-${kind}">${escapeHtml(message)}</div></div>`;
    }

    async function loadProfileFromFirebase() {
        const root = document.getElementById('userProfileContent');
        if (!root || typeof firebase === 'undefined' || !firebase.apps?.length) {
            return;
        }
        const authUser = firebase.auth().currentUser;
        if (!authUser) {
            showState(root, 'loading', 'Waiting for sign-in…');
            return;
        }
        showState(root, 'loading', 'Loading profile from Firebase…');
        try {
            const snap = await firebase.firestore().collection('users').doc(authUser.uid).get();
            if (!snap.exists) {
                showState(root, 'error', 'No Firestore profile found for your account yet.');
                return;
            }
            const card = document.createElement('div');
            card.className = 'user-profile-card';
            const inner = document.createElement('div');
            inner.id = 'userProfileInner';
            card.appendChild(inner);
            root.innerHTML = '';
            root.appendChild(card);
            renderProfile(inner, authUser, snap.data());
        } catch (err) {
            console.error(err);
            showState(root, 'error', err.message || 'Could not load profile.');
        }
    }

    function onAuthReady() {
        loadProfileFromFirebase();
    }

    document.addEventListener('visualbook-auth-ready', onAuthReady);

    document.addEventListener('DOMContentLoaded', () => {
        const tryLater = () => {
            if (typeof firebase !== 'undefined' && firebase.apps?.length && firebase.auth().currentUser) {
                if (!document.documentElement.classList.contains('locked')) {
                    loadProfileFromFirebase();
                }
            }
        };
        setTimeout(tryLater, 800);
        setTimeout(tryLater, 2000);
    });
})();