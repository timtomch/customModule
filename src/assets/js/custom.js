(function () {
    /* Scroll vers #rnv-section-carte quand l'utilisateur clique "Où nous trouver" (#find_us_link,
       anciennement #Search_tips_link)
       (le href est retiré du HTML car Primo NDE interprète "#ancre" comme une route Angular) */
    document.addEventListener("click", function (e) {
        var link = e.target && e.target.closest ? e.target.closest("#find_us_link") : null;
        if (!link) return;
        e.preventDefault();
        var target = document.getElementById("rnv-section-carte");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, true);

    /* Scroll vers #rnv-section-aides quand l'utilisateur clique "Besoin d'aide ?" (#help_link),
       même principe que "Où nous trouver ?" ci-dessus. */
    document.addEventListener("click", function (e) {
        var link = e.target && e.target.closest ? e.target.closest("#help_link") : null;
        if (!link) return;
        e.preventDefault();
        var target = document.getElementById("rnv-section-aides");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, true);
})();
