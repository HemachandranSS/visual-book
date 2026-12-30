(function () {
    const SECTION_OPTIONS = [
        { id: 'visual', label: 'Visual Books' },
        { id: 'kalvi', label: 'Kalvi' },
        { id: 'magazines', label: 'Magazines' },
        { id: 'miscellaneous', label: 'Miscellaneous' },
        { id: 'upsc', label: 'UPSC' },
        { id: 'philately', label: 'Philately' },
    ];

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

    const DEFAULT_GUEST_SECTIONS = ['visual', 'kalvi', 'magazines', 'miscellaneous', 'upsc'];

    function currentSections(data) {
        if ((data.role || 'guest') === 'admin') {
            return SECTION_OPTIONS.map((s) => s.id);
        }
        const sections = Array.isArray(data.sections) ? data.sections : [];
        if (sections.includes('none')) return [];
        if (sections.includes('all')) return SECTION_OPTIONS.map((s) => s.id);
        if (data.sectionsRestricted === true) {
            return sections.filter((s) => SECTION_OPTIONS.some((opt) => opt.id === s));
        }
        if (sections.length === 0) return DEFAULT_GUEST_SECTIONS.slice();
        return sections.filter((s) => SECTION_OPTIONS.some((opt) => opt.id === s));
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

    function sectionChecksHtml(userId, data) {
        const selected = new Set(currentSections(data));
        const allOn = selected.size === SECTION_OPTIONS.length;
        const boxes = SECTION_OPTIONS.map(
            (opt) => `
            <label class="admin-section-check">
                <input type="checkbox" data-section="${opt.id}" ${selected.has(opt.id) ? 'checked' : ''} />
                ${escapeHtml(opt.label)}
            </label>`
        ).join('');
        return `
            <div class="admin-section-grid" data-user="${escapeHtml(userId)}">
                <label class="admin-section-check admin-section-all">
                    <input type="checkbox" data-section="all" ${allOn ? 'checked' : ''} />
                    All sections
                </label>
                ${boxes}
            </div>
        `;
    }

    function renderUsers(root, rows, currentUid) {
        const sorted = rows.slice().sort((a, b) => {
            const ta = a.data.createdAt?.toDate?.() || 0;
            const tb = b.data.createdAt?.toDate?.() || 0;
            return tb - ta;
        });

        const cards = sorted
            .map(({ id, data }) => {
                const role = data.role || 'guest';
                const approved = data.approved === true;
                const isSelf = id === currentUid;
                return `<article class="admin-user-card" data-user-id="${escapeHtml(id)}">
                    <div class="admin-user-head">
                        <div>
                            <h2>${escapeHtml(data.fullName || 'Unnamed user')}</h2>
                            <p>${escapeHtml(data.email || '—')} · ${escapeHtml(data.city || 'no city')}</p>
                            <p class="admin-user-meta"><code>${escapeHtml(id)}</code> · registered ${escapeHtml(formatTimestamp(data.createdAt))}</p>
                        </div>
                        <div class="admin-user-badges">
                            <span class="admin-badge role-${escapeHtml(role)}">${escapeHtml(role)}</span>
                            <span class="admin-badge approved-${approved ? 'yes' : 'no'}">${approved ? 'approved' : 'blocked'}</span>
                        </div>
                    </div>
                    <div class="admin-user-controls">
                        <label>Role
                            <select data-field="role" ${isSelf ? 'disabled' : ''}>
                                <option value="guest" ${role !== 'admin' ? 'selected' : ''}>guest</option>
                                <option value="admin" ${role === 'admin' ? 'selected' : ''}>admin</option>
                            </select>
                        </label>
                        <label class="admin-approve-toggle">
                            <input type="checkbox" data-field="approved" ${approved ? 'checked' : ''} ${isSelf ? 'disabled' : ''} />
                            Approved to sign in
                        </label>
                    </div>
                    ${sectionChecksHtml(id, data)}
                    <div class="admin-user-actions">
                        <button type="button" class="admin-save-btn" data-save="${escapeHtml(id)}">Save access</button>
                        <span class="admin-save-status" data-status="${escapeHtml(id)}"></span>
                    </div>
                    ${isSelf ? '<p class="admin-self-note">You cannot remove your own admin role or block yourself.</p>' : ''}
                </article>`;
            })
            .join('');

        root.innerHTML = `
            <div class="admin-toolbar">
                <input type="search" id="adminUserSearch" placeholder="Search name, email, or city" />
                <span id="adminUserCount">${sorted.length} users</span>
            </div>
            <div class="admin-user-list">${cards || '<p>No users in Firestore.</p>'}</div>
        `;

        bindAdminControls(root);
    }

    function selectedSections(card) {
        const allBox = card.querySelector('input[data-section="all"]');
        if (allBox?.checked) return ['all'];
        const picked = [...card.querySelectorAll('input[data-section]')]
            .filter((el) => el.dataset.section !== 'all' && el.checked)
            .map((el) => el.dataset.section);
        return picked.length ? picked : ['none'];
    }

    function bindAdminControls(root) {
        const search = root.querySelector('#adminUserSearch');
        const countEl = root.querySelector('#adminUserCount');
        search?.addEventListener('input', () => {
            const q = search.value.trim().toLowerCase();
            let visible = 0;
            root.querySelectorAll('.admin-user-card').forEach((card) => {
                const text = card.textContent.toLowerCase();
                const show = !q || text.includes(q);
                card.hidden = !show;
                if (show) visible += 1;
            });
            if (countEl) countEl.textContent = `${visible} users`;
        });

        root.querySelectorAll('.admin-user-card').forEach((card) => {
            const allBox = card.querySelector('input[data-section="all"]');
            const sectionBoxes = [...card.querySelectorAll('input[data-section]')].filter(
                (el) => el.dataset.section !== 'all'
            );
            allBox?.addEventListener('change', () => {
                sectionBoxes.forEach((box) => {
                    box.checked = allBox.checked;
                });
            });
            sectionBoxes.forEach((box) => {
                box.addEventListener('change', () => {
                    if (allBox) allBox.checked = sectionBoxes.every((el) => el.checked);
                });
            });
        });

        root.querySelectorAll('[data-save]').forEach((btn) => {
            btn.addEventListener('click', () => saveUserAccess(btn.getAttribute('data-save')));
        });
    }

    async function saveUserAccess(userId) {
        const card = document.querySelector(`.admin-user-card[data-user-id="${CSS.escape(userId)}"]`);
        const status = document.querySelector(`[data-status="${CSS.escape(userId)}"]`);
        if (!card) return;
        const role = card.querySelector('[data-field="role"]')?.value || 'guest';
        const approved = !!card.querySelector('[data-field="approved"]')?.checked;
        const sections = selectedSections(card);
        if (status) status.textContent = 'Saving…';
        try {
            const ref = firebase.firestore().collection('users').doc(userId);
            await ref.update({
                role,
                approved,
                sections,
                sectionsRestricted: true,
            });
            const saved = await ref.get();
            const savedSections = currentSections(saved.data() || {});
            const selected = new Set(savedSections);
            card.querySelectorAll('input[data-section]').forEach((box) => {
                if (box.dataset.section === 'all') {
                    box.checked = selected.size === SECTION_OPTIONS.length;
                } else {
                    box.checked = selected.has(box.dataset.section);
                }
            });
            if (status) status.textContent = 'Saved';
            const roleBadge = card.querySelector('.admin-badge[class*="role-"]');
            const approvedBadge = card.querySelector('.admin-badge[class*="approved-"]');
            if (roleBadge) {
                roleBadge.className = `admin-badge role-${role}`;
                roleBadge.textContent = role;
            }
            if (approvedBadge) {
                approvedBadge.className = `admin-badge approved-${approved ? 'yes' : 'no'}`;
                approvedBadge.textContent = approved ? 'approved' : 'blocked';
            }
        } catch (err) {
            console.error(err);
            if (status) {
                status.textContent =
                    (err.message || 'Save failed.') +
                    ' Publish the updated Firestore rules so admins can change access.';
            }
        }
    }

    function showMessage(root, className, text) {
        root.innerHTML = `<div class="${className}">${escapeHtml(text)}</div>`;
    }

    let adminUsersLoaded = false;

    async function loadAdminUsers() {
        const root = document.getElementById('adminUsersContent');
        const authPanel = document.getElementById('adminAuthPanel');
        if (!root || typeof firebase === 'undefined' || !firebase.apps?.length) {
            return;
        }
        if (adminUsersLoaded) return;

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
            renderUsers(root, rows, authUser.uid);
            adminUsersLoaded = true;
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
