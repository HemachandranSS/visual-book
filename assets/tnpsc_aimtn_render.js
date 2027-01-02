(function () {
  const GROUP_LABEL = {
    group1: "Group 1",
    group2: "Group 2 & 2A",
    group3: "Group 3",
    group4: "Group 4",
  };

  const GROUP_UNIT_ORDER = {
    group1: ["g1-u1", "g1-u2", "g1-u3", "g1-u4", "g1-u5", "g1-u6", "g1-apt", "g1-ca", "strategy"],
    group2: ["g2-lang", "g2-gs", "g2-apt", "g2-mains", "g2a-mains", "g1-ca", "strategy"],
    group3: ["g3-tamil", "g3-gs", "g3-apt", "g1-ca", "strategy"],
    group4: ["g4-tamil", "g4-gs", "g4-ca", "strategy"],
  };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderAimTn(data) {
    const mount = document.getElementById("aimtn-mount");
    if (!mount || !data) return;

    const units = data.syllabusUnits || {};
    const items = data.items || [];
    let active = "group1";

    const tabs = el("div", "aimtn-group-tabs");
    tabs.setAttribute("role", "tablist");
    Object.keys(GROUP_LABEL).forEach((g) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = GROUP_LABEL[g];
      b.dataset.group = g;
      b.setAttribute("role", "tab");
      if (g === active) b.classList.add("is-on");
      b.addEventListener("click", () => {
        active = g;
        tabs.querySelectorAll("button").forEach((x) => x.classList.toggle("is-on", x.dataset.group === g));
        draw();
      });
      tabs.appendChild(b);
    });
    mount.appendChild(tabs);

    const grid = el("div", "aimtn-unit-grid");
    mount.appendChild(grid);

    function draw() {
      grid.replaceChildren();
      const order = GROUP_UNIT_ORDER[active] || [];
      const seen = new Set();

      order.forEach((unitKey) => {
        seen.add(unitKey);
        const matches = items.filter(
          (it) => (it.groups || []).includes(active) && (it.units || []).includes(unitKey)
        );
        if (!matches.length) return;

        const block = el("article", "aimtn-unit-card");
        block.appendChild(el("h3", "aimtn-unit-title", units[unitKey] || unitKey));
        const list = el("div", "aimtn-playlist-list");
        matches.forEach((it) => {
          const a = document.createElement("a");
          a.href = it.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          const label = it.kind === "search" ? "🔍 " + it.title.replace(/^Search: /, "") : it.title;
          a.textContent = it.count ? `${label} (${it.count})` : label;
          if (it.kind === "search") a.classList.add("aimtn-search-link");
          list.appendChild(a);
        });
        block.appendChild(list);
        grid.appendChild(block);
      });

      const other = items.filter((it) => {
        if (!(it.groups || []).includes(active)) return false;
        return !(it.units || []).some((u) => seen.has(u));
      });
      if (other.length) {
        const block = el("article", "aimtn-unit-card");
        block.appendChild(el("h3", "aimtn-unit-title", "More on this group"));
        const list = el("div", "aimtn-playlist-list");
        other.forEach((it) => {
          const a = document.createElement("a");
          a.href = it.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = it.count ? `${it.title} (${it.count})` : it.title;
          list.appendChild(a);
        });
        block.appendChild(list);
        grid.appendChild(block);
      }

      if (!grid.children.length) {
        grid.appendChild(
          el("p", "note", "No mapped playlists for this group yet — try the channel search or refresh the catalog.")
        );
      }
    }

    draw();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const url = document.body.getAttribute("data-aimtn-json") || "../assets/tnpsc/tnpsc_aimtn.json";
    fetch(url)
      .then((r) => r.json())
      .then(renderAimTn)
      .catch(() => {
        const m = document.getElementById("aimtn-mount");
        if (m) m.appendChild(el("p", "note", "Could not load AIM TN catalog. Use the channel link below."));
      });
  });
})();