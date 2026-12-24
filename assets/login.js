document.documentElement.classList.add('locked');

const FIREBASE_SDK_VERSION = '10.14.1';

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
                <h2>Sign in</h2>
                <p class="login-subtitle">Firebase account required. New users need approval in Firestore.</p>
                <input type="email" id="loginEmail" placeholder="Email" autocomplete="username" />
                <input type="password" id="loginPassword" placeholder="Password" autocomplete="current-password" />
                <div id="loginError"></div>
                <button type="button" id="loginBtn" class="login-primary">Sign in with email</button>
                <button type="button" id="loginSignupBtn" class="login-secondary">Create account</button>
                <div class="login-divider"><span>or</span></div>
                <button type="button" id="loginGoogleBtn" class="login-google">Continue with Google</button>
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

async function ensureUserDoc(db, user) {
    const ref = db.collection('users').doc(user.uid);
    const snap = await ref.get();
    if (snap.exists) {
        return snap.data();
    }
    const payload = {
        email: user.email || '',
        role: 'guest',
        approved: false,
        sections: [],
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
    await ref.set(payload);
    return { email: payload.email, role: payload.role, approved: payload.approved, sections: payload.sections };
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
    const emailInput = document.getElementById('loginEmail');
    const pwInput = document.getElementById('loginPassword');
    const errDiv = document.getElementById('loginError');
    const signInBtn = document.getElementById('loginBtn');
    const signUpBtn = document.getElementById('loginSignupBtn');
    const googleBtn = document.getElementById('loginGoogleBtn');
    const signOutBtn = document.getElementById('authSignOutBtn');

    let auth = null;
    let db = null;
    let currentProfile = null;

    const pageSection = inferPageSection();

    async function handleAuthedUser(user) {
        currentProfile = await ensureUserDoc(db, user);
        if (!currentProfile.approved && currentProfile.role !== 'admin') {
            lockUi(overlay, signOutBtn);
            showOverlayMessage(
                overlay,
                errDiv,
                'Your account is waiting for approval. Ask the site owner to set approved: true in Firestore users/' +
                    user.uid,
                true
            );
            return;
        }
        if (!canAccessSection(currentProfile, pageSection)) {
            lockUi(overlay, signOutBtn);
            showOverlayMessage(
                overlay,
                errDiv,
                `You don't have access to this section (${pageSection}). Update sections in Firestore.`,
                true
            );
            return;
        }
        showOverlayMessage(overlay, errDiv, '', false);
        unlockUi(overlay, signOutBtn);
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
                lockUi(overlay, signOutBtn);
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

        signInBtn.addEventListener('click', async () => {
            errDiv.textContent = '';
            try {
                await auth.signInWithEmailAndPassword(emailInput.value.trim(), pwInput.value);
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Sign in failed.', true);
            }
        });

        signUpBtn.addEventListener('click', async () => {
            errDiv.textContent = '';
            try {
                await auth.createUserWithEmailAndPassword(emailInput.value.trim(), pwInput.value);
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Sign up failed.', true);
            }
        });

        googleBtn.addEventListener('click', async () => {
            errDiv.textContent = '';
            try {
                const provider = new firebase.auth.GoogleAuthProvider();
                await auth.signInWithPopup(provider);
            } catch (e) {
                showOverlayMessage(overlay, errDiv, e.message || 'Google sign-in failed.', true);
            }
        });

        if (signOutBtn) {
            signOutBtn.addEventListener('click', () => auth.signOut());
        }

        const tryEnter = (e) => {
            if (e.key === 'Enter') signInBtn.click();
        };
        if (emailInput) emailInput.addEventListener('keydown', tryEnter);
        if (pwInput) pwInput.addEventListener('keydown', tryEnter);
        if (emailInput) setTimeout(() => emailInput.focus(), 50);
    }

    initFirebase().catch((err) => {
        console.error(err);
        showOverlayMessage(overlay, errDiv, 'Could not load Firebase SDK.', true);
    });
});