const PHILATELY_STORAGE_KEY = "tnPhilatelyPassportProgress_v3";
const PHILATELY_PROGRESS_JSON = "assets/progress.json";

let philatelyProgressCache = null;
let philatelyProgressReady = null;
let philatelyProgressDirty = false;

const PHILATELY_WHO_KEYS = ["me", "wife", "child"];

function philatelyEmptyProgress() {
    return { version: 1, updatedAt: null, me: {}, wife: {}, child: {} };
}

function philatelyNormalizeProgress(raw) {
    if (!raw || typeof raw !== "object") return philatelyEmptyProgress();
    const out = philatelyEmptyProgress();
    out.version = raw.version || 1;
    out.updatedAt = raw.updatedAt || null;
    PHILATELY_WHO_KEYS.forEach(function (who) {
        if (raw.visits && raw.visits[who]) {
            out[who] = { ...raw.visits[who] };
        } else if (raw[who] && typeof raw[who] === "object") {
            out[who] = { ...raw[who] };
        }
    });
    return out;
}

function philatelyMergeVisitBuckets(base, overlay) {
    const out = philatelyNormalizeProgress(base);
    const over = philatelyNormalizeProgress(overlay);
    PHILATELY_WHO_KEYS.forEach(function (who) {
        out[who] = { ...out[who], ...over[who] };
    });
    const baseTime = Date.parse(out.updatedAt || "") || 0;
    const overTime = Date.parse(over.updatedAt || "") || 0;
    out.updatedAt = overTime >= baseTime ? over.updatedAt : out.updatedAt;
    return out;
}

async function philatelyInitProgress() {
    if (philatelyProgressReady) return philatelyProgressReady;
    philatelyProgressReady = (async function () {
        let fromGit = philatelyEmptyProgress();
        try {
            const res = await fetch(PHILATELY_PROGRESS_JSON, { cache: "no-store" });
            if (res.ok) {
                fromGit = philatelyNormalizeProgress(await res.json());
            }
        } catch (_) { /* offline or file:// */ }

        let fromLocal = philatelyEmptyProgress();
        try {
            const raw = localStorage.getItem(PHILATELY_STORAGE_KEY);
            if (raw) fromLocal = philatelyNormalizeProgress(JSON.parse(raw));
        } catch (_) {}

        const gitTime = Date.parse(fromGit.updatedAt || "") || 0;
        const localTime = Date.parse(fromLocal.updatedAt || "") || 0;

        if (localTime > gitTime) {
            philatelyProgressCache = philatelyMergeVisitBuckets(fromGit, fromLocal);
            philatelyProgressDirty = true;
        } else {
            philatelyProgressCache = fromGit;
            philatelyProgressDirty = false;
        }
        philatelySaveProgressLocal(philatelyProgressCache);
        return philatelyProgressCache;
    })();
    return philatelyProgressReady;
}

function philatelySaveProgressLocal(data) {
    try {
        localStorage.setItem(PHILATELY_STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
}

function philatelyProgress() {
    return philatelyProgressCache || philatelyEmptyProgress();
}

function philatelySaveProgress(data) {
    data.updatedAt = new Date().toISOString();
    philatelyProgressCache = philatelyNormalizeProgress(data);
    philatelyProgressDirty = true;
    philatelySaveProgressLocal(philatelyProgressCache);
}

function philatelyGetVisit(who, destId) {
    const all = philatelyProgress();
    return (all[who] && all[who][String(destId)]) || null;
}

function philatelySetVisit(who, destId, patch) {
    const all = philatelyNormalizeProgress(philatelyProgress());
    if (!all[who]) all[who] = {};
    const prev = all[who][String(destId)] || {};
    all[who][String(destId)] = { ...prev, ...patch };
    philatelySaveProgress(all);
    return all[who][String(destId)];
}

function philatelyStampedCount(who) {
    const bucket = philatelyProgress()[who];
    if (!bucket) return 0;
    return Object.values(bucket).filter(function (v) { return v && v.stamped; }).length;
}

function philatelyAnyoneStamped(destId) {
    return PHILATELY_FAMILY.some(function (m) {
        const v = philatelyGetVisit(m.id, destId);
        return v && v.stamped;
    });
}

function philatelyProgressJsonText() {
    return JSON.stringify(philatelyNormalizeProgress(philatelyProgress()), null, 2) + "\n";
}

function philatelyDownloadProgressJson() {
    const blob = new Blob([philatelyProgressJsonText()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "progress.json";
    a.click();
    URL.revokeObjectURL(a.href);
}

function philatelyRenderSyncBar(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;

    function paint() {
        const dirty = philatelyProgressDirty;
        el.innerHTML =
            '<p class="philately-sync-msg">' +
            (dirty
                ? "Edits saved in browser. <strong>Download</strong> replaces <code>philately-passport/assets/progress.json</code> — commit that file to sync other devices."
                : "Visit log loaded from <code>philately-passport/assets/progress.json</code> (commit that file to share progress).") +
            '</p>' +
            '<button type="button" class="philately-sync-btn" id="philatelySyncDownload">Download progress.json for git</button>';
        const btn = document.getElementById("philatelySyncDownload");
        if (btn) {
            btn.addEventListener("click", function () {
                philatelyDownloadProgressJson();
                paint();
            });
        }
    }
    paint();
}