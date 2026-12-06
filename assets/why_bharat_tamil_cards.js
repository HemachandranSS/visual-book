(function setupWhyBharatTamilCards() {
    const anchor = document.getElementById("whyBharatEnglishCard");
    if (!anchor || !anchor.parentElement) return;

    const BOOK_EN = "books17/books/visual-books/Why_Bharat_Matters_-_S_Jaishankar";
    const BOOK_TM = "books32/books/visual-books/Why_Bharat_Matters_Tamil_-_S_Jaishankar";
    const probeUrl = new URL(`${BOOK_TM}/1.pdf`, window.location.origin + "/").toString();

    const subStyle = "margin-top:6px;color:var(--muted);font-size:0.88rem;";

    function insertAfter(node, html) {
        node.insertAdjacentHTML("afterend", html);
    }

    function infoCard() {
        insertAfter(
            anchor,
            `<div class="card" style="cursor:default;opacity:0.92;">
                <h2 class="card-title">விஸ்வாமித்ரா இந்தியா (Tamil edition)</h2>
                <p class="card-sub" style="${subStyle}">
                    Official Rupa Tamil translation (~248 pp.). Not hosted yet — split your scan with
                    <code>scripts/prepare_bilingual_pdf_book.py</code> into <code>${BOOK_TM}</code>.
                    See <code>docs/why_bharat_matters_tamil.md</code>.
                </p>
            </div>`
        );
    }

    function liveCards() {
        insertAfter(
            anchor,
            `<a class="card" href="dual_pdf_viewer.html?book=${encodeURIComponent(BOOK_TM)}" target="_blank">
                <h2 class="card-title">Why Bharat Matters — விஸ்வாமித்ரா இந்தியா (Tamil)</h2>
            </a>
            <a class="card" href="dual_pdf_viewer.html?bookEm=${encodeURIComponent(BOOK_EN)}&amp;bookTm=${encodeURIComponent(BOOK_TM)}" target="_blank">
                <h2 class="card-title">Why Bharat Matters — English &amp; Tamil (paired)</h2>
                <p class="card-sub" style="${subStyle}">English left · Tamil right · same page index</p>
            </a>`
        );
    }

    fetch(probeUrl, { method: "HEAD" })
        .then(function (res) {
            if (res.ok) liveCards();
            else infoCard();
        })
        .catch(function () {
            infoCard();
        });
})();