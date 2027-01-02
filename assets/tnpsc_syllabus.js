document.querySelectorAll(".switcher").forEach(function (bar) {
    bar.addEventListener("click", function (event) {
        var button = event.target.closest("button");
        if (!button) return;
        var target = document.getElementById(button.dataset.target);
        if (!target) return;
        bar.querySelectorAll("button").forEach(function (item) {
            item.classList.toggle("is-on", item === button);
        });
        var section = bar.parentElement;
        section.querySelectorAll(".sheet").forEach(function (sheet) {
            sheet.classList.toggle("is-on", sheet === target);
        });
    });
});