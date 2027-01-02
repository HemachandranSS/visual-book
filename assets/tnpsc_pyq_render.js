(function () {
  const GROUP_LABEL = {
    group1: "Group 1",
    group2: "Group 2 & 2A",
    group3: "Group 3",
    group4: "Group 4",
  };

  const STAGE_LABEL = {
    prelims: "Prelims",
    mains: "Mains / descriptive",
    objective: "Objective paper",
    keys: "Answer keys",
    archive: "Archive",
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function yearFromRow(row) {
    if (row.year) return row.year;
    const blob = [row.date, row.exam, row.notification, ...(row.links || []).map((l) => l.href)].join(" ");
    const m = blob.match(/20\d{2}/g);
    return m ? m.sort().pop() : "Undated";
  }

  function renderLinks(links) {
    const wrap = el("div", "pyq-link-row");
    (links || []).forEach((link) => {
      const a = document.createElement("a");
      a.href = link.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = link.label || (link.kind === "portal" ? "Open keys" : "PDF");
      if (link.kind === "portal") a.classList.add("pyq-link-portal");
      wrap.appendChild(a);
    });
    return wrap;
  }

  function renderPage(data, filterGroup) {
    const mount = document.getElementById("pyq-mount");
    if (!mount || !data || !data.rows) return;

    const rows = data.rows.filter((r) => r.group === filterGroup);
    if (!rows.length) {
      mount.appendChild(
        el(
          "p",
          "lede",
          "No entries matched this group in the scraped TNPSC listings yet. Use the official links below — Group 3 papers often appear only on the answer-key index."
        )
      );
      return;
    }

    const byYear = new Map();
    rows.forEach((row) => {
      const y = yearFromRow(row);
      if (!byYear.has(y)) byYear.set(y, []);
      byYear.get(y).push(row);
    });

    const years = [...byYear.keys()].sort((a, b) => {
      if (a === "Undated") return 1;
      if (b === "Undated") return -1;
      return Number(b) - Number(a);
    });

    const nav = el("nav", "pyq-year-nav", null);
    nav.setAttribute("aria-label", "Years");
    years.forEach((y) => {
      const a = document.createElement("a");
      a.href = `#pyq-y${y}`;
      a.textContent = y;
      nav.appendChild(a);
    });
    mount.appendChild(nav);

    years.forEach((y) => {
      const section = el("section", "pyq-year-block");
      section.id = `pyq-y${y}`;
      const h2 = el("h2", "pyq-year-title", y);
      section.appendChild(h2);

      const grid = el("div", "pyq-grid");
      byYear
        .get(y)
        .sort((a, b) => (a.exam || "").localeCompare(b.exam || ""))
        .forEach((row) => {
          const card = el("article", "pyq-card");
          const meta = el("p", "pyq-card-meta");
          const bits = [];
          if (row.stage && STAGE_LABEL[row.stage]) bits.push(STAGE_LABEL[row.stage]);
          if (row.source) bits.push(row.source.replace("answerkey", "answer keys"));
          meta.textContent = bits.join(" · ");
          card.appendChild(meta);

          card.appendChild(el("h3", "pyq-card-title", row.exam || row.notification || "Exam"));
          if (row.subject) card.appendChild(el("p", "pyq-card-subject", row.subject));
          if (row.date) card.appendChild(el("p", "pyq-card-date", row.date));
          if (row.notification && row.notification !== row.exam) {
            card.appendChild(el("p", "pyq-card-notif", `Notification: ${row.notification}`));
          }
          card.appendChild(renderLinks(row.links));
          grid.appendChild(card);
        });
      section.appendChild(grid);
      mount.appendChild(section);
    });
  }

  function renderHubCounts(data) {
    const mount = document.getElementById("pyq-hub-counts");
    if (!mount || !data) return;
    ["group1", "group2", "group3", "group4"].forEach((g) => {
      const n = (data.rows || []).filter((r) => r.group === g).length;
      const p = el("p", "pyq-hub-stat");
      p.innerHTML = `<strong>${GROUP_LABEL[g]}</strong> — ${n} listing${n === 1 ? "" : "s"}`;
      mount.appendChild(p);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const group = document.body.getAttribute("data-pyq-group");
    const jsonUrl = document.body.getAttribute("data-pyq-json") || "../assets/tnpsc/tnpsc_pyqs.json";

    fetch(jsonUrl)
      .then((r) => r.json())
      .then((data) => {
        if (group === "hub") renderHubCounts(data);
        else if (group) renderPage(data, group);
      })
      .catch(() => {
        const mount = document.getElementById("pyq-mount") || document.getElementById("pyq-hub-counts");
        if (mount) {
          mount.appendChild(
            el(
              "p",
              "lede",
              "Could not load the local PYQ index. Open the official TNPSC question-paper pages from the links below."
            )
          );
        }
      });
  });
})();