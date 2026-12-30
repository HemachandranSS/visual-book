/* Loads NCERT / TN SCERT PDFs into the dual viewer. Inactive unless ?textbook= is present. */
(function () {
    const raw = new URLSearchParams(window.location.search).get('textbook');
    if (!raw || bookName || (bookEmParam && bookTmParam) || pdfParam) return;

    const SOURCES = {
        'https://d21mc000xink7q.cloudfront.net': { name: 'TN SCERT', back: 'tn_scert_index.html' },
        'https://ncert.nic.in': { name: 'NCERT', back: 'ncert_index.html' },
    };
    let url;
    try { url = new URL(raw); } catch { return; }
    const source = SOURCES[url.origin];
    if (!source || !/\.pdf$/i.test(url.pathname)) return;

    const title = params.get('title') || decodeURIComponent(url.pathname.split('/').pop());
    document.title = title;
    subtitle.textContent = `${source.name} textbook`;
    bookBadge.style.display = 'inline-flex';
    bookBadge.textContent = title;

    const options = {
        stopAtErrors: false,
        isOffscreenCanvasSupported: false,
        isImageDecoderSupported: false,
        isEvalSupported: false,
        useWorkerFetch: false,
    };
    const CHUNK = 512 * 1024;

    async function getRange(begin, end) {
        const res = await fetch(url.href, { headers: { Range: `bytes=${begin}-${end - 1}` } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return { status: res.status, data: new Uint8Array(await res.arrayBuffer()) };
    }

    async function getLength() {
        const ctrl = new AbortController();
        const res = await fetch(url.href, { signal: ctrl.signal });
        ctrl.abort();
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return Number(res.headers.get('content-length')) || 0;
    }

    // These files can exceed 150 MB and the host hides Accept-Ranges from
    // cross-origin scripts, so fetch byte ranges on demand ourselves.
    async function openDocument() {
        const length = await getLength();
        if (length <= CHUNK * 4) {
            const res = await fetch(url.href);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return pdfjsLib.getDocument({ ...options, data: new Uint8Array(await res.arrayBuffer()) }).promise;
        }
        const first = await getRange(0, CHUNK);
        if (first.status !== 206) {
            return pdfjsLib.getDocument({ ...options, data: first.data }).promise;
        }
        const transport = new pdfjsLib.PDFDataRangeTransport(length, first.data);
        transport.requestDataRange = async (begin, end) => {
            for (let attempt = 0; attempt < 3; attempt++) {
                try {
                    const part = await getRange(begin, end);
                    transport.onDataRange(begin, part.data);
                    return;
                } catch (err) {
                    console.warn('Retrying PDF range:', err);
                }
            }
            alert('Part of this textbook could not be loaded. Check your connection and reload.');
        };
        return pdfjsLib.getDocument({
            ...options, range: transport, rangeChunkSize: CHUNK,
            disableAutoFetch: true, disableStream: true,
        }).promise;
    }

    function link(text, href, newTab) {
        const a = document.createElement('a');
        a.textContent = text;
        a.href = href;
        a.style.cssText = 'color:inherit;font-weight:600;text-decoration:underline;';
        if (newTab) { a.target = '_blank'; a.rel = 'noopener'; }
        return a;
    }

    function showFallback() {
        hideLoading();
        pagesContainer.style.display = 'none';
        const box = welcomeMessage.querySelector('.welcome-text');
        const msg = document.createElement('p');
        msg.textContent = source.name === 'NCERT'
            ? 'NCERT does not allow other websites to display its PDFs. Open the PDF on the NCERT site, or download it and choose the file to read it here.'
            : `This PDF could not be loaded from ${source.name}. Try again, or open it directly.`;
        const actions = document.createElement('p');
        actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:16px;justify-content:center;';
        const choose = link('Choose downloaded PDF', '#');
        choose.addEventListener('click', (e) => { e.preventDefault(); fileInput.click(); });
        actions.append(link('Open original PDF', url.href, true), choose, link('Back to textbooks', source.back));
        box.replaceChildren(msg, actions);
        welcomeMessage.style.display = '';
    }

    (async function load() {
        showLoading();
        try {
            pdfDoc = await openDocument();
            bookMode = false;
            bookPages = [];
            hasZoomed = false;
            pageRotation = 0;
            totalPages = pdfDoc.numPages;
            currentPage = 1;
            hideLoading();
            updatePageInfo();
            renderPages();
            updateNavigationButtons();
        } catch (error) {
            console.error('Error loading textbook PDF:', error);
            showFallback();
        }
    })();
})();
