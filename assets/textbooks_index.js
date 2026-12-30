(function () {
    const board = document.body.dataset.board;
    const $ = (id) => document.getElementById(id);
    const classBar = $('tbClasses'), mediumSel = $('tbMedium'), termSel = $('tbTerm');
    const search = $('tbSearch'), list = $('tbList'), count = $('count');
    const query = new URLSearchParams(location.search);
    let data, current;

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        return node;
    }
    function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }
    function anchor(cls, text, href) {
        const a = el('a', cls, text);
        a.href = href; a.target = '_blank'; a.rel = 'noopener';
        return a;
    }
    function viewerHref(file, title) {
        return 'dual_pdf_viewer.html?' + new URLSearchParams({ textbook: data.base + file, title });
    }
    function fillSelect(sel, values, allLabel, keep) {
        sel.replaceChildren(new Option(allLabel, ''), ...values.map((v) => new Option(v, v)));
        sel.value = values.includes(keep) ? keep : '';
    }
    const unique = (key) => [...new Set(current.books.map((b) => b[key]).filter(Boolean))];

    function selectClass(id, medium, term) {
        current = data.classes.find((c) => c.id === id) || data.classes[0];
        [...classBar.children].forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.id) === current.id)));
        const first = ['English', 'Tamil', 'Hindi'];
        const rank = (m) => (first.includes(m) ? first.indexOf(m) : 9);
        fillSelect(mediumSel, unique('medium').sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)), 'All mediums', medium);
        const terms = unique('term').sort();
        fillSelect(termSel, terms, 'All terms', term);
        termSel.hidden = terms.length < 2;
        if (termSel.hidden) termSel.value = '';
        render();
    }

    function card(book) {
        const node = el('article', 'card tb-card');
        const meta = [book.medium, book.term, book.chapters ? plural(book.chapters, 'chapter') : ''].filter(Boolean).join(' · ');
        if (book.page) node.append(el('h3', 'card-title', book.title), el('p', 'card-meta', meta));
        else node.append(el('h3', 'card-title', meta));
        const links = el('div', 'tb-links');
        const name = `${current.label} · ${book.title} (${[book.medium, book.term].filter(Boolean).join(', ')})`;
        if (book.page) {
            const details = el('details');
            details.append(el('summary', '', 'Choose a chapter'), links);
            details.addEventListener('toggle', () => {
                if (!details.open || links.childElementCount) return;
                book.files.forEach(([label, file]) => links.append(anchor('tb-link', label, viewerHref(file, `${name} · ${label}`))));
            });
            node.append(details, anchor('tb-original', 'View on NCERT', book.page));
        } else {
            links.append(anchor('tb-link', 'Read', viewerHref(book.files[0][1], name)));
            node.append(links, anchor('tb-original', 'Original PDF', data.base + book.files[0][1]));
        }
        return node;
    }

    function render() {
        const q = search.value.trim().toLowerCase();
        const books = current.books.filter((b) =>
            (!mediumSel.value || b.medium === mediumSel.value) &&
            (!termSel.value || b.term === termSel.value) &&
            (!q || `${b.subject} ${b.title} ${b.medium}`.toLowerCase().includes(q)));
        count.textContent = plural(books.length, 'book');
        const groups = new Map();
        books.forEach((b) => { if (!groups.has(b.subject)) groups.set(b.subject, []); groups.get(b.subject).push(b); });
        const sections = [...groups].map(([subject, items]) => {
            const s = el('section', 'section'), head = el('div', 'section-head'), grid = el('div', 'grid tb-grid');
            head.append(el('h2', 'section-title', subject), el('div', 'section-note', plural(items.length, 'book')));
            items.forEach((b) => grid.append(card(b)));
            s.append(head, grid);
            return s;
        });
        list.replaceChildren(...(sections.length ? sections : [el('div', 'empty', 'No textbooks match these filters.')]));
        const next = new URLSearchParams({ class: current.id });
        if (mediumSel.value) next.set('medium', mediumSel.value);
        if (termSel.value) next.set('term', termSel.value);
        history.replaceState(null, '', '?' + next);
    }

    mediumSel.addEventListener('change', render);
    termSel.addEventListener('change', render);
    search.addEventListener('input', render);

    fetch(`../assets/${board}_textbooks.json`)
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then((json) => {
            data = json;
            data.classes.forEach((c) => {
                const b = el('button', 'tb-chip', c.label);
                b.type = 'button'; b.dataset.id = c.id;
                b.addEventListener('click', () => selectClass(c.id, mediumSel.value, termSel.value));
                classBar.append(b);
            });
            $('tbSource').href = data.source;
            $('tbUpdated').textContent = data.updated;
            selectClass(Number(query.get('class')), query.get('medium'), query.get('term'));
        })
        .catch(() => list.replaceChildren(el('div', 'empty', 'The textbook list could not be loaded. Reload the page to try again.')));
})();
