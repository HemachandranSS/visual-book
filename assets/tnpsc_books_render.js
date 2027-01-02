(function () {
  const ROLE_LABEL = {
    essential: "Essential",
    "strong-alt": "Strong alternative",
    revision: "Revision / practice",
    "mains-depth": "Mains depth",
  };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderBooks(data) {
    const mount = document.getElementById("books-mount");
    if (!mount || !data || !data.groups) return;

    const groupKeys = ["group1", "group2", "group3", "group4"];
    let active = groupKeys[0];

    const tabs = el("div", "aimtn-group-tabs");
    groupKeys.forEach((g) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = data.groups[g].label;
      b.dataset.group = g;
      if (g === active) b.classList.add("is-on");
      b.addEventListener("click", () => {
        active = g;
        tabs.querySelectorAll("button").forEach((x) => x.classList.toggle("is-on", x.dataset.group === g));
        draw();
      });
      tabs.appendChild(b);
    });
    mount.appendChild(tabs);

    const body = el("div", "books-body");
    mount.appendChild(body);

    function draw() {
      body.replaceChildren();
      const g = data.groups[active];
      if (!g) return;

      body.appendChild(el("p", "books-standard", g.standard));
      if (data.disclaimer) {
        body.appendChild(el("p", "note books-disclaimer", data.disclaimer));
      }

      (g.categories || []).forEach((cat) => {
        const section = el("section", "books-category");
        section.appendChild(el("h2", "books-cat-title", cat.title));
        if (cat.blurb) section.appendChild(el("p", "books-cat-blurb", cat.blurb));

        const grid = el("div", "books-grid");
        (cat.books || []).forEach((book) => {
          const card = el("article", "book-card");
          const role = book.role || "";
          if (role && ROLE_LABEL[role]) {
            card.appendChild(el("p", "book-role", ROLE_LABEL[role]));
          }
          card.appendChild(el("h3", "book-title", book.title));
          const meta = [book.author, book.publisher].filter(Boolean).join(" · ");
          if (meta) card.appendChild(el("p", "book-meta", meta));
          if (book.notes) card.appendChild(el("p", "book-notes", book.notes));
          if (book.covers && book.covers.length) {
            card.appendChild(el("p", "book-covers", "Stages: " + book.covers.join(", ")));
          }
          const linkRow = el("div", "book-link-row");
          if (book.localHref) {
            const a = document.createElement("a");
            a.href = book.localHref;
            a.textContent = book.localHref.includes("tn_scert") ? "Open in TN SCERT library" : "Open in NCERT library";
            linkRow.appendChild(a);
          }
          if (linkRow.children.length) card.appendChild(linkRow);
          grid.appendChild(card);
        });
        section.appendChild(grid);
        body.appendChild(section);
      });
    }

    draw();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const url = document.body.getAttribute("data-books-json") || "../assets/tnpsc/tnpsc_books.json";
    fetch(url)
      .then((r) => r.json())
      .then(renderBooks)
      .catch(() => {
        const m = document.getElementById("books-mount");
        if (m) m.appendChild(el("p", "note", "Could not load book list JSON."));
      });
  });
})();