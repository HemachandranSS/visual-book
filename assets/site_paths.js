/** Resolve repo-root-relative paths on GitHub Pages (e.g. /visual-book/...). */
(function (global) {
    function repoRootPathname() {
        const path = global.location.pathname || "/";
        const anchors = ["/philately-passport/", "/pages/"];
        for (let i = 0; i < anchors.length; i++) {
            const idx = path.indexOf(anchors[i]);
            if (idx > 0) return path.slice(0, idx);
        }
        const parts = path.split("/").filter(Boolean);
        if (!parts.length) return "";
        if (parts.length === 1 && /\.html?$/i.test(parts[0])) return "";
        if (/\.html?$/i.test(parts[parts.length - 1])) {
            return "/" + parts.slice(0, -1).join("/");
        }
        return "/" + parts.join("/");
    }

    function assetUrl(relativePath) {
        const rel = String(relativePath || "").replace(/^\/+/, "");
        if (!rel) return global.location.origin + "/";
        if (/^https?:\/\//i.test(rel)) return rel;
        // Magazine / DK repos on the same host (not under /visual-book/).
        if (/^books\d+\//i.test(rel) || /^books\/books\//i.test(rel)) {
            return new URL("/" + rel, global.location.origin).href;
        }
        const root = repoRootPathname();
        const joined = (root ? root + "/" : "/") + rel;
        const normalized = joined.replace(/\/{2,}/g, "/");
        return new URL(normalized, global.location.origin).href;
    }

    global.repoRootPathname = repoRootPathname;
    global.assetUrl = assetUrl;
})(typeof window !== "undefined" ? window : globalThis);