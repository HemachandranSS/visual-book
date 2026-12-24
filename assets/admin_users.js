(function () {
    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatTimestamp(value) {
        if (!value) return '—';
        try {
            if (typeof value.toDate === 'function') {
                return value.toDate().toLocaleString();
            }
        } catch {
            /* ignore */
        }
        return String(value);
    }

    function formatSections(sections) {
        if (!Array.isArray(sections) || !sections.length) {
            return 'all (empty list)';
        }
        return sections.join(', ');
    }

    function providerLabel(user) {
        if (!user?.providerData?.length) return '—';
        return user.providerData
            .map((p) => {
                if (p.providerId === 'google.com') return 'Google';
                if (p.providerId === 'password') return 'Email / password';
                return p.providerId;
            })
            .join(', ');
    }

    function renderCurrentAuthPanel(container, user) {
        if (!user) return;
        container.innerHTML = `
            <div class="admin-auth-panel">
                <h2>Your Firebase Auth (admin session)</h2>
                <p><strong>UID:</strong> <code>${escapeHtml(user.uid)}</code></p>
                <p><strong>Sign-in:</strong> ${escapeHtml(providerLabel(user))} ·
                <strong>Email verified:</strong> ${user.emailVerified ? 'Yes' : 'No'}</p>
                <p><strong>Account created:</strong> ${escapeHtml(user.metadata?.creationTime || '—')} ·
                <strong>Last sign-in:</strong> ${escapeHtml(user.metadata?.lastSignInTime || '—')}</p>
            </div>
        `;
    }

    function renderTable(root, rows) {
        const sorted = rows.slice().sort((a, b) => {
            const ta = a.data.createdAt?.toDate?.() || 0;
            const tb = b.data.createdAt?.toDate?.() || 0;
            return tb - ta;
        });

        const body = sorted
            .map(({ id, data }) => {
                const role = data.role || 'guest';
                const approved = data.approved === true;
                return `<tr>
                    <td><code>${escapeHtml(id)}</code></td>
                    <td>${escapeHtml(data.fullName || '—')}</td>
                    <td>${escapeHtml(data.email || '—')}</td>
                    <td>${escapeHtml(data.phone || '—')}</td>
                    <td>${escapeHtml(data.city || '—')}</td>
                    <td><span class="admin-badge role-${escapeHtml(role)}">${escapeHtml(role)}</span></td>
                    <td><span class="admin-badge approved-${approved ? 'yes' : 'no'}">${approved ? 'approved' : 'not approved'}</span></td>
                    <td>${escapeHtml(formatSections(data.sections))}</td>
                    <td>${escapeHtml(formatTimestamp(data.createdAt))}</td>
                </tr>`;
            })
            .join('');

        root.innerHTML = `
            <div class="admin-users-table-wrap">
                <table class="admin-users-table">
                    <thead>
                        <tr>
                            <th>User ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>City</th>
                            <th>Role</th>
                            <th>Access</th>
                            <th>Sections</th>
                            <th>Registered</th>
                        </tr>
                    </thead>
                    <tbody>${body || '<tr><td colspan="9">No users in Firestore.</td></tr>'}</tbody>
                </table>
            </div>
        `;
    }

    function showMessage(root, className, text) {
        root.innerHTML = `<div class="${className}">${escapeHtml(text)}</div>`;
    }

    async function loadAdminUsers() {
        const root = document.getElementById('adminUsersContent');
        const authPanel = document.getElementById('adminAuthPanel');
        if (!root || typeof firebase === 'undefined' || !firebase.apps?.length) {
            return;
        }

        const profile = window.__visualBookAuthProfile;
        const authUser = firebase.auth().currentUser;

        if (!authUser) {
            showMessage(root, 'admin-users-loading', 'Waiting for sign-in…');
            return;
        }

        if (!profile || profile.role !== 'admin') {
            showMessage(
                root,
                'admin-users-denied',
                'Admin access only. Sign in with an account that has role: admin in Firestore.'
            );
            if (authPanel) authPanel.innerHTML = '';
            return;
        }

        if (authPanel) {
            renderCurrentAuthPanel(authPanel, authUser);
        }

        showMessage(root, 'admin-users-loading', 'Loading all users from Firestore…');

        try {
            const snap = await firebase.firestore().collection('users').get();
            const rows = snap.docs.map((doc) => ({ id: doc.id, data: doc.data() }));
            renderTable(root, rows);
        } catch (err) {
            console.error(err);
            showMessage(
                root,
                'admin-users-error',
                (err.message || 'Could not load users.') +
                    ' Publish updated Firestore rules (admin list permission) in Firebase Console.'
            );
        }
    }

    document.addEventListener('visualbook-auth-ready', () => {
        setTimeout(loadAdminUsers, 100);
    });

    document.addEventListener('DOMContentLoaded', () => {
        const retry = () => {
            if (
                typeof firebase !== 'undefined' &&
                firebase.apps?.length &&
                firebase.auth().currentUser &&
                !document.documentElement.classList.contains('locked')
            ) {
                loadAdminUsers();
            }
        };
        setTimeout(retry, 900);
        setTimeout(retry, 2200);
    });
})();