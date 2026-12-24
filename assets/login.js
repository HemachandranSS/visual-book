document.documentElement.classList.add('locked');

const FIREBASE_SDK_VERSION = '10.14.1';
const PENDING_PROFILE_KEY = 'pendingUserProfile_v1';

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
    if (path.includes('upsc')) return 'upsc';
    if (path.includes('visual_index')) return 'visual';
    if (path.includes('miscellaneous_index')) return 'miscellaneous';
    if (
        /india_today|business_today|auto_today|sportstar|vikatan|digit_index|efy_index|osfy_index|technology_index|personal_finance|india_today_group/.test(
            path
        )
    ) {
        return 'magazines';
    }
    if (path.includes('dual_pdf_viewer') || path.includes('single_pdf_viewer')) return 'viewers';
    return 'hub';
}

function canAccessSection(profile, section) {
    if (!profile) return false;
    if (profile.role === 'admin') return true;
    if (!profile.approved) return false;
    const sections = Array.isArray(profile.sections) ? profile.sections : [];
    if (sections.includes('all')) return true;
    if (sections.length === 0) return true;
    if (section === 'viewers') {
        const contentSections = ['visual', 'magazines', 'miscellaneous', 'upsc', 'philately', 'hub', 'viewers', 'all'];
        return sections.some((s) => contentSections.includes(s));
    }
    return sections.includes(section);
}

function buildOverlayHtml() {
    return `
        <div id="loginOverlay">
            <div class="login-card">
                <div id="authPanelSignIn" class="auth-panel">
                    <h2>Sign in</h2>
                    <p class="login-subtitle">Use your existing account.</p>
                    <input type="email" id="signInEmail" placeholder="Email" autocomplete="username" />
                    <input type="password" id="signInPassword" placeholder="Password" autocomplete="current-password" />
                    <button type="button" id="signInEmailBtn" class="login-primary">Sign in with email</button>
                    <div class="login-divider"><span>or</span></div>
                    <button type="button" id="signInGoogleBtn" class="login-google">Sign in with Google</button>
                    <button type="button" id="goToSignUpBtn" class="login-link-btn">Don’t have an account? Sign up</button>
                </div>
                <div id="authPanelSignUp" class="auth-panel" hidden>
                    <h2>Sign up</h2>
                    <p class="login-subtitle">Create a new account with your details.</p>
                    <input type="text" id="regFullName" placeholder="Full name *" autocomplete="name" maxlength="120" />
                    <input type="tel" id="regPhone" placeholder="Phone (optional)" autocomplete="tel" maxlength="20" />
                    <input type="text" id="regCity" placeholder="City (optional)" autocomplete="address-level2" maxlength="80" />
                    <input type="email" id="signUpEmail" placeholder="Email" autocomplete="email" />
                    <input type="password" id="signUpPassword" placeholder="Password (min 6 characters)" autocomplete="new-password" />
                    <button type="button" id="signUpEmailBtn" class="login-primary">Create account</button>
                    <div class="login-divider"><span>or</span></div>
                    <button type="button" id="signUpGoogleBtn" class="login-google">Sign up with Google</button>
                    <button type="button" id="goToSignInBtn" class="login-link-btn">Already have an account? Sign in</button>
                </div>
                <div id="authPanelProfile" class="auth-panel" hidden>
                    <h2>Complete profile</h2>
                    <p class="login-subtitle">Add your details to finish registration.</p>
                    <input type="text" id="profileFullName" placeholder="Full name *" autocomplete="name" maxlength="120" />
                    <input type="tel" id="profilePhone" placeholder="Phone (optional)" autocomplete="tel" maxlength="20" />
                    <input type="text" id="profileCity" placeholder="City (optional)" autocomplete="address-level2" maxlength="80" />
                    <button type="button" id="profileSaveBtn" class="login-primary">Save and continue</button>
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

function unlockUi(overlay, signOutBtn) {
    if (overlay) overlay.classList.add('hidden');
    document.documentElement.classList.remove('locked');
    if (signOutBtn) signOutBtn.hidden = false;
}

function lockUi(overlay, signOutBtn) {
    document.documentElement.classList.add('locked');
    if (overlay) overlay.classList.remove('hidden');
    if (signOutBtn) signOutBtn.hidden = true;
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
    const panelSignIn = document.getElementById('authPanelSignIn');
    const panelSignUp = document.getElementById('authPanelSignUp');
    const panelProfile = document.getElementById('authPanelProfile');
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
        errDiv.textContent = '';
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
            lockUi(overlay, signOutBtn);
            showOverlayMessage(
                overlay,
                errDiv,
                `You don't have access to this section (${pageSection}).`,
                true
            );
            return;
        }
        showOverlayMessage(overlay, errDiv, '', false);
        unlockUi(overlay, signOutBtn);
    }

    async function handleAuthedUser(user) {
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
                currentProfile = null;
                profileCompletionUser = null;
                lockUi(overlay, signOutBtn);
                showAuthPanel('signin');
                return;
            }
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

        document.getElementById('signInEmailBtn').addEventListener('click', async () => {
            errDiv.textContent = '';
            try {
                await auth.signInWithEmailAndPassword(
                    signInEmailInput.value.trim(),
                    signInPasswordInput.value
                );
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Sign in failed.', true);
            }
        });

        document.getElementById('signUpEmailBtn').addEventListener('click', async () => {
            errDiv.textContent = '';
            const fields = validateSignUpFields();
            if (!fields) return;
            if (signUpPasswordInput.value.length < 6) {
                showOverlayMessage(overlay, errDiv, 'Password must be at least 6 characters.', true);
                return;
            }
            try {
                savePendingProfile(fields);
                await auth.createUserWithEmailAndPassword(
                    signUpEmailInput.value.trim(),
                    signUpPasswordInput.value
                );
            } catch (e) {
                sessionStorage.removeItem(PENDING_PROFILE_KEY);
                showOverlayMessage(overlay, errDiv, e.message || 'Sign up failed.', true);
            }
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

        document.getElementById('profileSaveBtn').addEventListener('click', async () => {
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

        signInEmailInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') document.getElementById('signInEmailBtn').click();
        });
        signInPasswordInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') document.getElementById('signInEmailBtn').click();
        });
        signUpPasswordInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') document.getElementById('signUpEmailBtn').click();
        });
        setTimeout(() => signInEmailInput.focus(), 50);

        showAuthPanel('signin');
    }

    initFirebase().catch((err) => {
        console.error(err);
        showOverlayMessage(overlay, errDiv, 'Could not load Firebase SDK.', true);
    });
});