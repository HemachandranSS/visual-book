(function () {
    function esc(s) {
        return String(s)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function renderTreeList(nodes) {
        if (!nodes || !nodes.length) return "";
        var html = '<ul class="tree">';
        nodes.forEach(function (node) {
            if (typeof node === "string") {
                html += "<li><span>" + esc(node) + "</span></li>";
                return;
            }
            var head = node[0];
            var rest = node.slice(1);
            var sub = "";
            if (rest.length) {
                sub = '<ul class="tree tree-sub">';
                rest.forEach(function (child) {
                    if (typeof child === "string") {
                        sub += "<li><span>" + esc(child) + "</span></li>";
                    } else if (Array.isArray(child)) {
                        sub += "<li><span>" + esc(child[0]) + "</span>";
                        if (child.length > 1) {
                            sub += renderTreeList(child.slice(1).map(function (x) {
                                return typeof x === "string" ? x : x;
                            }));
                        }
                        sub += "</li>";
                    }
                });
                sub += "</ul>";
            }
            html += "<li><span>" + esc(head) + "</span>" + sub + "</li>";
        });
        html += "</ul>";
        return html;
    }

    function renderBranch(branch) {
        var clusters = (branch.clusters || []).map(function (c) {
            return (
                '<section class="cluster">' +
                (c.title ? "<h4>" + esc(c.title) + "</h4>" : "") +
                renderTreeList(c.tree) +
                "</section>"
            );
        }).join("");
        return (
            '<details class="branch">' +
            "<summary>" +
            esc(branch.summary) +
            "</summary>" +
            '<div class="clusters">' +
            clusters +
            "</div></details>"
        );
    }

    function bindFilter(root) {
        var input = root.querySelector("[data-filter]");
        if (!input) return;
        input.addEventListener("input", function () {
            var query = input.value.trim().toLowerCase();
            root.querySelectorAll(".branch").forEach(function (branch) {
                var hit = !query || branch.textContent.toLowerCase().indexOf(query) !== -1;
                branch.hidden = !hit;
                if (query) branch.open = hit;
            });
            root.querySelectorAll(".part-title").forEach(function (title) {
                var node = title.nextElementSibling;
                var any = false;
                while (node && !node.classList.contains("part-title")) {
                    if (node.classList.contains("branch") && !node.hidden) any = true;
                    node = node.nextElementSibling;
                }
                title.hidden = !!query && !any;
            });
        });
    }

    function renderBreakdown(container, groupKey, blockId) {
        var data = window.TNPSC_SYLLABUS_TREES && window.TNPSC_SYLLABUS_TREES[groupKey];
        if (!data || !container) return;
        var block = blockId
            ? data.blocks.filter(function (b) { return b.id === blockId; })[0]
            : data.blocks[0];
        if (!block) block = data.blocks[0];
        var partsHtml = (block.parts || [])
            .map(function (part) {
                return (
                    '<h3 class="part-title">' +
                    esc(part.partTitle) +
                    "</h3>" +
                    (part.branches || []).map(renderBranch).join("")
                );
            })
            .join("");
        container.classList.add("breakdown");
        container.innerHTML =
            '<p class="sheet-sub">Full topic breakdown. Open a heading, or type a word to find it.</p>' +
            '<label class="filter"><input type="search" data-filter placeholder="Filter topics in this syllabus" aria-label="Filter topics"></label>' +
            partsHtml;
        bindFilter(container);
    }

    function mountGroupPage(groupKey) {
        var root = document.querySelector("[data-tnpsc-tree-root]");
        var switcher = document.querySelector("[data-tnpsc-tree-switch]");
        if (!root || !window.TNPSC_SYLLABUS_TREES) return;
        var data = window.TNPSC_SYLLABUS_TREES[groupKey];
        if (!data) return;

        if (switcher && data.blocks.length > 1) {
            switcher.setAttribute("data-tnpsc-group", groupKey);
            switcher.innerHTML = data.blocks
                .map(function (b, i) {
                    return (
                        '<button type="button" class="' +
                        (i === 0 ? "is-on " : "") +
                        '" data-block="' +
                        esc(b.id) +
                        '">' +
                        esc(b.label) +
                        "</button>"
                    );
                })
                .join("");
            if (!switcher.dataset.bound) {
                switcher.dataset.bound = "1";
                switcher.addEventListener("click", function (e) {
                    var btn = e.target.closest("button[data-block]");
                    if (!btn) return;
                    var bar = e.currentTarget;
                    var gk = bar.getAttribute("data-tnpsc-group");
                    var rt = document.querySelector("[data-tnpsc-tree-root]");
                    bar.querySelectorAll("button").forEach(function (b) {
                        b.classList.toggle("is-on", b === btn);
                    });
                    renderBreakdown(rt, gk, btn.dataset.block);
                });
            }
        } else if (switcher) {
            switcher.innerHTML = "";
        }
        renderBreakdown(root, groupKey, data.blocks[0] && data.blocks[0].id);
    }

    window.renderTnpscBreakdown = renderBreakdown;
    window.mountTnpscGroupTrees = mountGroupPage;
})();