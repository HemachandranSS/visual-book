const FIREBASE_SDK_VERSION = '10.14.1';
const PENDING_PROFILE_KEY = 'pendingUserProfile_v1';
const AUTH_SESSION_KEY = 'visualBookAuthSession_v1';

function hasAuthSessionHint() {
    try {
        return localStorage.getItem(AUTH_SESSION_KEY) === '1';
    } catch {
        return false;
    }
}

function setAuthSessionHint(active) {
    try {
        if (active) localStorage.setItem(AUTH_SESSION_KEY, '1');
        else localStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
        /* ignore */
    }
}

function applyInitialAuthShell() {
    if (hasAuthSessionHint()) {
        document.documentElement.classList.add('auth-restoring');
    } else {
        document.documentElement.classList.add('locked');
    }
}

applyInitialAuthShell();

const firebaseScriptUrls = [
    `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app-compat.js`,
    `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-auth-compat.js`,
    `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-firestore-compat.js`,
];

function isFirebaseConfigured() {
    const c = window.FIREBASE_CONFIG;
    if (!c || !c.apiKey || !c.projectId) return false;
    return !String(c.apiKey).includes('REPLACE_ME') && !String(c.projectId).includes('REPLACE_ME');
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(script);
    });
}

async function loadFirebaseSdk() {
    for (const url of firebaseScriptUrls) {
        await loadScript(url);
    }
}

function inferPageSection() {
    const path = (window.location.pathname || '').toLowerCase();
    if (path.includes('philately-passport')) return 'philately';
    if (path.includes('tnpsc')) return 'admin';
    if (path.includes('upsc')) return 'upsc';
    if (path.includes('visual_index')) return 'visual';
    // Textbook pages share Visual Books access, so no new Firestore section is needed.
    if (/\/(ncert|tn_scert)_index/.test(path)) return 'visual';
    if (path.includes('kalvi_index')) return 'kalvi';
    if (path.includes('miscellaneous_index')) return 'miscellaneous';
    if (
        /india_today|business_today|auto_today|sportstar|vikatan|digit_index|efy_index|osfy_index|technology_index|ai_index|personal_finance|india_today_group/.test(
            path
        )
    ) {
        return 'magazines';
    }
    if (path.includes('dual_pdf_viewer') || path.includes('single_pdf_viewer')) return 'viewers';
    if (path.includes('user_profile')) return 'hub';
    if (path.includes('admin_users') || path.includes('my_yt_playlist')) return 'admin';
    return 'hub';
}

function emailVerificationContinueUrl() {
    const host = window.location.hostname || '';
    if (host === 'localhost' || host === '127.0.0.1') {
        return `${window.location.origin}/`;
    }
    return 'https://hemachandranss.github.io/visual-book/';
}

function userHasPasswordProvider(user) {
    return !!user?.providerData?.some((p) => p.providerId === 'password');
}

function needsEmailVerification(user) {
    return !!(user && userHasPasswordProvider(user) && !user.emailVerified);
}

const CONTENT_SECTIONS = ['visual', 'kalvi', 'magazines', 'miscellaneous', 'upsc', 'philately'];
const DEFAULT_GUEST_SECTIONS = ['visual', 'kalvi', 'magazines', 'miscellaneous', 'upsc'];

function effectiveSections(profile) {
    if (!profile) return [];
    if (profile.role === 'admin') return CONTENT_SECTIONS.slice();
    const sections = Array.isArray(profile.sections) ? profile.sections : [];
    if (sections.includes('none')) return [];
    if (sections.includes('all')) return CONTENT_SECTIONS.slice();
    if (profile.sectionsRestricted === true) {
        return sections.filter((s) => CONTENT_SECTIONS.includes(s));
    }
    if (sections.length === 0) return DEFAULT_GUEST_SECTIONS.slice();
    return sections.filter((s) => CONTENT_SECTIONS.includes(s));
}

function canAccessSection(profile, section) {
    if (!profile) return false;
    if (section === 'admin') return profile.role === 'admin';
    if (profile.role === 'admin') return true;
    if (!profile.approved) return false;
    if (section === 'hub') return true;
    const allowed = effectiveSections(profile);
    if (section === 'viewers') return allowed.length > 0;
    return allowed.includes(section);
}

function sectionForHubHref(href) {
    const h = String(href || '').toLowerCase();
    if (h.includes('visual_index')) return 'visual';
    if (h.includes('kalvi_index')) return 'kalvi';
    if (h.includes('miscellaneous')) return 'miscellaneous';
    if (h.includes('tnpsc')) return 'admin';
    if (h.includes('upsc')) return 'upsc';
    if (h.includes('philately')) return 'philately';
    if (h.includes('user_profile')) return 'hub';
    if (
        /digit_index|efy_index|osfy_index|vikatan_index|sportstar_index|technology_index|ai_index|personal_finance|india_today|business_today|auto_today/.test(
            h
        )
    ) {
        return 'magazines';
    }
    return null;
}

function hubHomeHref() {
    const path = window.location.pathname || '';
    if (/\/pages\//i.test(path) || /philately-passport/i.test(path)) {
        return '../index.html';
    }
    return 'index.html';
}

function applyHubSectionVisibility(profile) {
    const path = (window.location.pathname || '').toLowerCase();
    const onHub = path.endsWith('/') || path.endsWith('/index.html') || path.endsWith('index.html');
    if (!onHub || path.includes('/pages/')) return;
    document.querySelectorAll('a.card[href]').forEach((card) => {
        const section = card.getAttribute('data-section') || sectionForHubHref(card.getAttribute('href'));
        if (!section) return;
        const allowed = canAccessSection(profile, section);
        card.hidden = !allowed;
        card.style.display = allowed ? '' : 'none';
    });
}

function buildOverlayHtml() {
    return `
        <div id="loginOverlay">
            <div class="login-card">
                <div id="authPanelSignIn" class="auth-panel">
                    <h2>Sign in</h2>
                    <p class="login-subtitle">Use your existing account.</p>
                    <form id="signInForm" class="auth-form" action="#" method="post">
                        <input type="email" id="signInEmail" name="email" placeholder="Email" autocomplete="username" required />
                        <input type="password" id="signInPassword" name="password" placeholder="Password" autocomplete="current-password" required />
                        <button type="submit" id="signInEmailBtn" class="login-primary">Sign in with email</button>
                    </form>
                    <div class="login-divider"><span>or</span></div>
                    <button type="button" id="signInGoogleBtn" class="login-google">Sign in with Google</button>
                    <button type="button" id="goToSignUpBtn" class="login-link-btn">Don’t have an account? Sign up</button>
                </div>
                <div id="authPanelSignUp" class="auth-panel" hidden>
                    <h2>Sign up</h2>
                    <p class="login-subtitle">Create a new account with your details.</p>
                    <form id="signUpForm" class="auth-form" action="#" method="post">
                        <input type="text" id="regFullName" name="fullName" placeholder="Full name *" autocomplete="name" maxlength="120" required />
                        <input type="tel" id="regPhone" name="phone" placeholder="Phone (optional)" autocomplete="tel" maxlength="20" />
                        <input type="text" id="regCity" name="city" placeholder="City (optional)" autocomplete="address-level2" maxlength="80" />
                        <input type="email" id="signUpEmail" name="email" placeholder="Email" autocomplete="email" required />
                        <input type="password" id="signUpPassword" name="password" placeholder="Password (min 6 characters)" autocomplete="new-password" minlength="6" required />
                        <button type="submit" id="signUpEmailBtn" class="login-primary">Create account</button>
                    </form>
                    <div class="login-divider"><span>or</span></div>
                    <button type="button" id="signUpGoogleBtn" class="login-google">Sign up with Google</button>
                    <button type="button" id="goToSignInBtn" class="login-link-btn">Already have an account? Sign in</button>
                </div>
                <div id="authPanelProfile" class="auth-panel" hidden>
                    <h2>Complete profile</h2>
                    <p class="login-subtitle">Add your details to finish registration.</p>
                    <form id="profileForm" class="auth-form" action="#" method="post">
                        <input type="text" id="profileFullName" name="fullName" placeholder="Full name *" autocomplete="name" maxlength="120" required />
                        <input type="tel" id="profilePhone" name="phone" placeholder="Phone (optional)" autocomplete="tel" maxlength="20" />
                        <input type="text" id="profileCity" name="city" placeholder="City (optional)" autocomplete="address-level2" maxlength="80" />
                        <button type="submit" id="profileSaveBtn" class="login-primary">Save and continue</button>
                    </form>
                </div>
                <div id="authPanelVerifyEmail" class="auth-panel" hidden>
                    <h2>Verify your email</h2>
                    <p class="login-subtitle">Email/password accounts must confirm their address before using the site.</p>
                    <p class="login-verify-email">We sent a link to <strong id="verifyEmailAddress">your email</strong>. Open it, then click below.</p>
                    <button type="button" id="checkVerifyEmailBtn" class="login-primary">I verified — continue</button>
                    <button type="button" id="resendVerifyEmailBtn" class="login-secondary">Resend confirmation email</button>
                    <button type="button" id="verifySignOutBtn" class="login-link-btn">Sign out</button>
                </div>
                <div id="loginError"></div>
                <p id="loginStatus" class="login-status" hidden></p>
            </div>
        </div>
        <button type="button" id="authSignOutBtn" class="auth-sign-out" hidden>Sign out</button>
    `;
}

function showOverlayMessage(overlay, errDiv, message, isError) {
    if (errDiv) {
        errDiv.textContent = isError ? message : '';
    }
    const status = document.getElementById('loginStatus');
    if (status) {
        status.hidden = !message || isError;
        status.textContent = !isError ? message : '';
    }
}

function resolveProfilePageHref() {
    const path = window.location.pathname || '';
    if (/\/pages\//i.test(path)) {
        return 'user_profile.html';
    }
    if (/philately-passport/i.test(path)) {
        return '../pages/user_profile.html';
    }
    return 'pages/user_profile.html';
}

function resolveAdminPageHref() {
    const path = window.location.pathname || '';
    if (/\/pages\//i.test(path)) {
        return 'admin_users.html';
    }
    if (/philately-passport/i.test(path)) {
        return '../pages/admin_users.html';
    }
    return 'pages/admin_users.html';
}

function ensureAuthNav() {
    const profile = window.__visualBookAuthProfile;
    const profileHref = resolveProfilePageHref();
    let profileLink = document.getElementById('authProfileLink');
    if (!profileLink) {
        profileLink = document.createElement('a');
        profileLink.id = 'authProfileLink';
        profileLink.className = 'auth-profile-link';
        profileLink.textContent = 'Profile';
        document.body.appendChild(profileLink);
    }
    profileLink.href = profileHref;
    profileLink.hidden = false;

    let adminLink = document.getElementById('authAdminLink');
    const isAdmin = profile && profile.role === 'admin';
    if (isAdmin) {
        if (!adminLink) {
            adminLink = document.createElement('a');
            adminLink.id = 'authAdminLink';
            adminLink.className = 'auth-admin-link';
            adminLink.textContent = 'Admin';
            document.body.appendChild(adminLink);
        }
        adminLink.href = resolveAdminPageHref();
        adminLink.hidden = false;
    } else if (adminLink) {
        adminLink.hidden = true;
    }
}

function hideAuthNav() {
    const profileLink = document.getElementById('authProfileLink');
    if (profileLink) profileLink.hidden = true;
    const adminLink = document.getElementById('authAdminLink');
    if (adminLink) adminLink.hidden = true;
}

function unlockUi(overlay, signOutBtn) {
    if (overlay) overlay.classList.add('hidden');
    document.documentElement.classList.remove('locked');
    document.documentElement.classList.remove('auth-restoring');
    if (signOutBtn) signOutBtn.hidden = false;
    setAuthSessionHint(true);
    ensureAuthNav();
}

function lockUi(overlay, signOutBtn) {
    document.documentElement.classList.remove('auth-restoring');
    document.documentElement.classList.add('locked');
    if (overlay) overlay.classList.remove('hidden');
    if (signOutBtn) signOutBtn.hidden = true;
    hideAuthNav();
}

function readPendingProfile() {
    try {
        const raw = sessionStorage.getItem(PENDING_PROFILE_KEY);
        if (!raw) return null;
        sessionStorage.removeItem(PENDING_PROFILE_KEY);
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function savePendingProfile(fields) {
    sessionStorage.setItem(PENDING_PROFILE_KEY, JSON.stringify(fields));
}

function normalizeProfileFields(source) {
    return {
        fullName: String(source?.fullName || '').trim(),
        phone: String(source?.phone || '').trim(),
        city: String(source?.city || '').trim(),
    };
}

function buildUserCreatePayload(user, profileFields) {
    const fields = normalizeProfileFields(profileFields);
    return {
        email: user.email || '',
        fullName: fields.fullName,
        phone: fields.phone,
        city: fields.city,
        role: 'guest',
        approved: true,
        sections: [],
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
}

async function ensureUserDoc(db, user) {
    const ref = db.collection('users').doc(user.uid);
    const snap = await ref.get();
    if (snap.exists) {
        const data = snap.data();
        if (!data.fullName) {
            return { ...data, needsProfile: true };
        }
        return data;
    }

    const pending = readPendingProfile();
    const fromPending = normalizeProfileFields(pending);
    const fromGoogle = normalizeProfileFields({ fullName: user.displayName || '' });
    const merged = {
        fullName: fromPending.fullName || fromGoogle.fullName,
        phone: fromPending.phone,
        city: fromPending.city,
    };

    if (!merged.fullName) {
        return { needsProfile: true };
    }

    const payload = buildUserCreatePayload(user, merged);
    await ref.set(payload);
    return payload;
}

async function createUserDocFromForm(db, user, profileFields) {
    const fields = normalizeProfileFields(profileFields);
    if (!fields.fullName) {
        throw new Error('Full name is required.');
    }
    const ref = db.collection('users').doc(user.uid);
    const snap = await ref.get();
    if (snap.exists) {
        const existing = snap.data();
        if (existing.fullName) {
            return existing;
        }
        await ref.update({
            fullName: fields.fullName,
            phone: fields.phone,
            city: fields.city,
        });
        return { ...existing, fullName: fields.fullName, phone: fields.phone, city: fields.city };
    }
    const payload = buildUserCreatePayload(user, fields);
    await ref.set(payload);
    return payload;
}

function configErrorOverlay() {
    if (!document.getElementById('loginOverlay')) {
        document.body.insertAdjacentHTML(
            'afterbegin',
            `<div id="loginOverlay"><div class="login-card"><h2>Firebase not configured</h2><p class="login-subtitle">Edit <strong>assets/firebase-config.js</strong> using values from Firebase Console. See <strong>docs/firebase-auth.md</strong>.</p></div></div>`
        );
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (!isFirebaseConfigured()) {
        configErrorOverlay();
        return;
    }

    if (!document.getElementById('loginOverlay')) {
        document.body.insertAdjacentHTML('afterbegin', buildOverlayHtml());
    }

    const overlay = document.getElementById('loginOverlay');
    if (overlay && hasAuthSessionHint()) {
        overlay.classList.add('hidden');
    }
    const panelSignIn = document.getElementById('authPanelSignIn');
    const panelSignUp = document.getElementById('authPanelSignUp');
    const panelProfile = document.getElementById('authPanelProfile');
    const panelVerifyEmail = document.getElementById('authPanelVerifyEmail');
    const verifyEmailAddressEl = document.getElementById('verifyEmailAddress');
    const signInEmailInput = document.getElementById('signInEmail');
    const signInPasswordInput = document.getElementById('signInPassword');
    const signUpEmailInput = document.getElementById('signUpEmail');
    const signUpPasswordInput = document.getElementById('signUpPassword');
    const regFullNameInput = document.getElementById('regFullName');
    const regPhoneInput = document.getElementById('regPhone');
    const regCityInput = document.getElementById('regCity');
    const profileFullNameInput = document.getElementById('profileFullName');
    const profilePhoneInput = document.getElementById('profilePhone');
    const profileCityInput = document.getElementById('profileCity');
    const errDiv = document.getElementById('loginError');
    const signOutBtn = document.getElementById('authSignOutBtn');

    let auth = null;
    let db = null;
    let currentProfile = null;
    let profileCompletionUser = null;

    const pageSection = inferPageSection();

    function showAuthPanel(panel) {
        if (panelSignIn) panelSignIn.hidden = panel !== 'signin';
        if (panelSignUp) panelSignUp.hidden = panel !== 'signup';
        if (panelProfile) panelProfile.hidden = panel !== 'profile';
        if (panelVerifyEmail) panelVerifyEmail.hidden = panel !== 'verify';
        errDiv.textContent = '';
    }

    async function sendVerificationEmail(user) {
        const actionCodeSettings = {
            url: emailVerificationContinueUrl(),
            handleCodeInApp: false,
        };
        await user.sendEmailVerification(actionCodeSettings);
    }

    function showEmailVerificationPanel(user) {
        lockUi(overlay, signOutBtn);
        showAuthPanel('verify');
        if (verifyEmailAddressEl && user?.email) {
            verifyEmailAddressEl.textContent = user.email;
        }
        showOverlayMessage(
            overlay,
            errDiv,
            '',
            false
        );
        const status = document.getElementById('loginStatus');
        if (status) {
            status.hidden = false;
            status.textContent = 'Check your inbox (and spam) for the confirmation email.';
        }
    }

    function collectSignUpFields() {
        return normalizeProfileFields({
            fullName: regFullNameInput?.value,
            phone: regPhoneInput?.value,
            city: regCityInput?.value,
        });
    }

    function collectProfileFields() {
        return normalizeProfileFields({
            fullName: profileFullNameInput?.value,
            phone: profilePhoneInput?.value,
            city: profileCityInput?.value,
        });
    }

    function showProfileCompletion(user) {
        profileCompletionUser = user;
        lockUi(overlay, signOutBtn);
        showAuthPanel('profile');
        if (profileFullNameInput && !profileFullNameInput.value) {
            profileFullNameInput.value = user.displayName || '';
        }
    }

    async function finishAuthSuccess() {
        if (!currentProfile.approved && currentProfile.role !== 'admin') {
            lockUi(overlay, signOutBtn);
            showOverlayMessage(
                overlay,
                errDiv,
                'Your account is not approved. Contact the site owner.',
                true
            );
            return;
        }
        if (!canAccessSection(currentProfile, pageSection)) {
            window.location.replace(hubHomeHref());
            return;
        }
        showOverlayMessage(overlay, errDiv, '', false);
        window.__visualBookAuthProfile = currentProfile;
        unlockUi(overlay, signOutBtn);
        applyHubSectionVisibility(currentProfile);
        if (typeof auth !== 'undefined' && auth && auth.currentUser) {
            window.dispatchEvent(
                new CustomEvent('visualbook-auth-ready', {
                    detail: { user: auth.currentUser, profile: currentProfile },
                })
            );
        }
    }

    async function handleAuthedUser(user) {
        if (needsEmailVerification(user)) {
            try {
                await ensureUserDoc(db, user);
            } catch (e) {
                console.error(e);
            }
            showEmailVerificationPanel(user);
            return;
        }

        currentProfile = await ensureUserDoc(db, user);
        if (currentProfile.needsProfile) {
            showProfileCompletion(user);
            return;
        }
        await finishAuthSuccess();
    }

    function validateSignUpFields() {
        const fields = collectSignUpFields();
        if (!fields.fullName) {
            showOverlayMessage(overlay, errDiv, 'Full name is required.', true);
            return null;
        }
        return fields;
    }

    async function initFirebase() {
        await loadFirebaseSdk();
        if (!firebase.apps.length) {
            firebase.initializeApp(window.FIREBASE_CONFIG);
        }
        auth = firebase.auth();
        db = firebase.firestore();
        auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);

        auth.onAuthStateChanged(async (user) => {
            if (!user) {
                setAuthSessionHint(false);
                currentProfile = null;
                profileCompletionUser = null;
                window.__visualBookAuthProfile = null;
                lockUi(overlay, signOutBtn);
                showAuthPanel('signin');
                return;
            }
            setAuthSessionHint(true);
            if (overlay) overlay.classList.add('hidden');
            document.documentElement.classList.remove('locked');
            document.documentElement.classList.add('auth-restoring');
            try {
                await handleAuthedUser(user);
            } catch (e) {
                console.error(e);
                lockUi(overlay, signOutBtn);
                showOverlayMessage(overlay, errDiv, e.message || 'Could not load your profile.', true);
            }
        });

        document.getElementById('goToSignUpBtn').addEventListener('click', () => showAuthPanel('signup'));
        document.getElementById('goToSignInBtn').addEventListener('click', () => showAuthPanel('signin'));

        async function submitSignInEmail() {
            errDiv.textContent = '';
            try {
                await auth.signInWithEmailAndPassword(
                    signInEmailInput.value.trim(),
                    signInPasswordInput.value
                );
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Sign in failed.', true);
            }
        }

        async function submitSignUpEmail() {
            errDiv.textContent = '';
            const fields = validateSignUpFields();
            if (!fields) return;
            if (signUpPasswordInput.value.length < 6) {
                showOverlayMessage(overlay, errDiv, 'Password must be at least 6 characters.', true);
                return;
            }
            try {
                savePendingProfile(fields);
                const credential = await auth.createUserWithEmailAndPassword(
                    signUpEmailInput.value.trim(),
                    signUpPasswordInput.value
                );
                await sendVerificationEmail(credential.user);
            } catch (e) {
                sessionStorage.removeItem(PENDING_PROFILE_KEY);
                showOverlayMessage(overlay, errDiv, e.message || 'Sign up failed.', true);
            }
        }

        document.getElementById('signInForm').addEventListener('submit', (e) => {
            e.preventDefault();
            submitSignInEmail();
        });

        document.getElementById('signUpForm').addEventListener('submit', (e) => {
            e.preventDefault();
            submitSignUpEmail();
        });

        document.getElementById('signInGoogleBtn').addEventListener('click', async () => {
            errDiv.textContent = '';
            sessionStorage.removeItem(PENDING_PROFILE_KEY);
            try {
                const provider = new firebase.auth.GoogleAuthProvider();
                await auth.signInWithPopup(provider);
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Google sign-in failed.', true);
            }
        });

        document.getElementById('signUpGoogleBtn').addEventListener('click', async () => {
            errDiv.textContent = '';
            const fields = validateSignUpFields();
            if (!fields) return;
            savePendingProfile(fields);
            try {
                const provider = new firebase.auth.GoogleAuthProvider();
                await auth.signInWithPopup(provider);
            } catch (e) {
                sessionStorage.removeItem(PENDING_PROFILE_KEY);
                showOverlayMessage(overlay, errDiv, e.message || 'Google sign-up failed.', true);
            }
        });

        document.getElementById('resendVerifyEmailBtn').addEventListener('click', async () => {
            errDiv.textContent = '';
            const user = auth.currentUser;
            if (!user) return;
            try {
                await sendVerificationEmail(user);
                const status = document.getElementById('loginStatus');
                if (status) {
                    status.hidden = false;
                    status.textContent = 'Confirmation email sent again.';
                }
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Could not resend email.', true);
            }
        });

        document.getElementById('checkVerifyEmailBtn').addEventListener('click', async () => {
            errDiv.textContent = '';
            const user = auth.currentUser;
            if (!user) return;
            try {
                await user.reload();
                const refreshed = auth.currentUser;
                if (needsEmailVerification(refreshed)) {
                    showOverlayMessage(
                        overlay,
                        errDiv,
                        'Email not verified yet. Open the link in the email, then try again.',
                        true
                    );
                    return;
                }
                const status = document.getElementById('loginStatus');
                if (status) status.hidden = true;
                await handleAuthedUser(refreshed);
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Could not refresh status.', true);
            }
        });

        document.getElementById('verifySignOutBtn').addEventListener('click', () => auth.signOut());

        document.getElementById('profileForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            errDiv.textContent = '';
            const user = profileCompletionUser;
            if (!user) return;
            const fields = collectProfileFields();
            if (!fields.fullName) {
                showOverlayMessage(overlay, errDiv, 'Full name is required.', true);
                return;
            }
            try {
                currentProfile = await createUserDocFromForm(db, user, fields);
                profileCompletionUser = null;
                await finishAuthSuccess();
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Could not save profile.', true);
            }
        });

        if (signOutBtn) {
            signOutBtn.addEventListener('click', () => auth.signOut());
        }
        if (!hasAuthSessionHint()) {
            showAuthPanel('signin');
            if (signInEmailInput) setTimeout(() => signInEmailInput.focus(), 50);
        }
    }

    initFirebase().catch((err) => {
        console.error(err);
        showOverlayMessage(overlay, errDiv, 'Could not load Firebase SDK.', true);
    });
});