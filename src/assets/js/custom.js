(function () {
    /* ---------- 1️⃣ CONFIGURATION (générée automatiquement par vue) ---------- */
    const MAP           = {
    "my_library": "aigle.jpg",
    "agl_addm": "aigleddm.jpg",
    "agl_aigl": "aiglemol.jpg"
};             // { code_scope: "fichier_image.jpg" }
    const HEADINGS_MAP  = {
    "my_library": {
        "fr": "Médiathèque d’Aigle",
        "de": "Mediathek von Aigle",
        "en": "Aigle multimedia library"
    },
    "agl_addm": {
        "fr": "Médiathèque d'Aigle - site des Dents-du-Midi",
        "de": "Mediathek von Aigle - Standort Dents-du-Midi",
        "en": "Aigle multimedia library - Dents-du-Midi site"
    },
    "agl_aigl": {
        "fr": "Médiathèque d'Aigle - site du Molage",
        "de": "Mediathek von Aigle - Standort Molage",
        "en": "Aigle multimedia library - Molage site"
    }
};    // { code_scope: { fr/de/en: "Titre H1" } }
    const DEFAULT_SCOPE = "my_library"; // code du périmètre chargé par défaut
    const IMG_PATH = "/nde/custom/41BCULAUSA_SCHOOL-AGL/assets/images/homePageImages/";

    // ── Texte de présentation (sous le titre H1 dans la barre de recherche) ──
    const DESCRIPTION = {
    "fr": "La Médiathèque d’Aigle est destinée au public scolaire ainsi qu’aux habitant·e·s d’Aigle et des environs. Organisée sur 2 sites, elle propose une collection de livres, de films et de magazines, pour enfants et adultes",
    "de": "Die Mediathek von Aigle richtet sich an das schulische Publikum sowie an die Einwohner von Aigle und Umgebung. Sie ist auf 2 Standorte verteilt und bietet eine Sammlung von Büchern, Filmen und Zeitschriften für Kinder und Erwachsene.",
    "en": "The Aigle Media Library is intended for school audiences as well as residents of Aigle and the surrounding area. Spread across 2 sites, it offers a collection of books, films, and magazines for children and adults."
}; // { fr: "...", de: "...", en: "..." }

    // ── Bouton "En savoir plus" : scroll vers la section de présentation ──
    const LINK_LABEL = {
        fr: "En savoir plus",
        de: "Mehr erfahren",
        en: "Find out more"
    };

    // ── Image de présentation (section sous la barre de recherche) ──
    const PRES_MAP = {
    "my_library": "aigle_pres.jpg",
    "agl_addm": "aigleddm_pres.jpg",
    "agl_aigl": "aiglemol_pres.jpg"
}; // { code_scope: "fichier_pres.jpg" }

    // ── URL de la carte par scope (pré-générées par generer_vues.py) ──
    // Le JS ne construit pas d'URL : il sélectionne une valeur déjà fabriquée.
    const MAP_URLS = {
    "my_library": "https://map.renouvaud.ch/?embed=1&codeVuePrimo=41BCULAUSA_SCHOOL:AGL",
    "agl_addm": "https://map.renouvaud.ch/?embed=1&id=addm",
    "agl_aigl": "https://map.renouvaud.ch/?embed=1&id=aigl"
}; // { code_scope: "https://map.renouvaud.ch/?embed=1&..." }
    const MAP_FRAME_SEL = "#bib-map-frame";

    // ── QuickLinks (sélections thématiques) ──
    // Les <li data-rnv-sel> sont générés statiquement dans le HTML par generer_vues.py.
    // Le JS se contente de les montrer/cacher selon le scope.

    // ── Carte & bibliothèques ──
    // iframe src et fiches contact générés statiquement dans le HTML par generer_vues.py

    /* ---------- Méga-scopes génériques (identiques sur toutes les vues) ---------- */
    const MY_LIBRARY_SCOPE = "my_library";     // « Ma Bibliothèque » -> rejoue le scope par défaut
    const NETWORK_SCOPE    = "LibraryCatalog"; // « Bibliothèques scolaires et de lecture publique »
    // Titre du méga-scope réseau, par langue. ⚠ DE/EN à faire valider.
    const NETWORK_TITLE = {
        fr: "Bibliothèques scolaires et de lecture publique",
        de: "Schul- und öffentliche Bibliotheken",
        en: "School and public libraries"
    };

    /* Sélecteurs DOM */
    // [role^="menuitem"] : couvre "menuitem" ET "menuitemradio". Depuis la mise à jour
    // Primo d'octobre 2026, les options du menu de périmètre sont des "menuitemradio" :
    // avec [role="menuitem"], le changement de périmètre n'était plus détecté.
    const MENU_ITEM_SEL = '[role^="menuitem"][data-qa]'; // les options portent le CODE dans data-qa
    const BG_SEL        = '.top-bar-background-image';
    const HEADING_SEL   = '.custom-search-bar-container h1';

    // Migration in progress: logic is being moved to rnv-elphome.component.ts.
    // Set to false to re-enable this legacy implementation if needed.
    const ENABLE_LEGACY_HOMEPAGE_RUNTIME = false;
    if (!ENABLE_LEGACY_HOMEPAGE_RUNTIME) {
        return;
    }

    let currentCode = null;

    function getBgEl()      { return document.querySelector(BG_SEL); }
    function getHeadingEl() { return document.querySelector(HEADING_SEL); }

    /* Carte : sélectionne l'URL pré-générée du scope (repli sur le scope par défaut).
       Garde anti-rechargement : ne touche au src que s'il change réellement. */
    function applyMap(code) {
        const frame = document.querySelector(MAP_FRAME_SEL);
        if (!frame) return;
        const url = MAP_URLS[code] || MAP_URLS[DEFAULT_SCOPE];
        if (url && frame.getAttribute("src") !== url) {
            frame.setAttribute("src", url);
        }
    }

    /* Langue courante : <html lang>, sinon ?lang= dans l'URL, sinon FR */
    function detectLang() {
        let l = (document.documentElement.lang || "").slice(0, 2).toLowerCase();
        if (!l) {
            try { l = (new URLSearchParams(location.search).get("lang") || "").slice(0, 2).toLowerCase(); }
            catch (e) { /* noop */ }
        }
        return (l === "de" || l === "en") ? l : "fr";
    }

    /* Un code est-il géré par ce script ? (scopes locaux + 2 méga-scopes)
       MAP et HEADINGS_MAP sont toujours construits avec le même jeu de clés
       (même boucle, même code, dans generer_vues.py) : un seul suffit à vérifier. */
    function isHandled(code) {
        return !!code && (
            code === MY_LIBRARY_SCOPE ||
            code === NETWORK_SCOPE ||
            Object.prototype.hasOwnProperty.call(MAP, code)
        );
    }

    /* Titre H1 attendu pour un code donné (multilingue, repli FR) */
    function titleFor(code) {
        if (code === NETWORK_SCOPE) return NETWORK_TITLE[detectLang()] || NETWORK_TITLE.fr;
        const h = HEADINGS_MAP[code];
        if (!h) return "Recherche";
        const lang = detectLang();
        return h[lang] || h.fr || "Recherche";
    }

    /* ---------- Badge "Beta" affiché à côté du titre H1 ---------- */
    function makeBetaBadge() {
        const span = document.createElement("span");
        span.id = "rnv-beta-badge";
        span.style.display = "inline-flex";
        span.style.verticalAlign = "middle";
        span.style.marginLeft = "12px";
        span.innerHTML =
            '<svg width="80" height="30" viewBox="0 0 80 30" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Beta">' +
            '<rect width="80" height="30" rx="15" fill="#FF7A00"></rect>' +
            '<text x="40" y="20" text-anchor="middle" font-family="\'Inclusive Sans\', sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">Beta</text>' +
            '</svg>';
        return span;
    }

    /* Texte du titre isolé dans un <span> dédié, pour que le badge (sibling inline)
       survive aux mises à jour du titre (qui ne touchent plus que ce span). */
    function getHeadingTextEl(h1) {
        return h1.querySelector("#rnv-heading-text");
    }

    function setHeadingTitle(h1, text) {
        let textEl = getHeadingTextEl(h1);
        if (!textEl) {
            h1.textContent = "";
            textEl = document.createElement("span");
            textEl.id = "rnv-heading-text";
            h1.appendChild(textEl);
            h1.appendChild(makeBetaBadge());
        }
        textEl.textContent = text;
    }

    /* ---------- 2️⃣ Texte de présentation + bouton sous le H1 ---------- */
    function applyDescription() {
        const h1 = getHeadingEl();
        if (!h1 || !h1.parentNode) return;

        const lang = detectLang();
        const text = DESCRIPTION[lang] || DESCRIPTION.fr || "";

        // Texte de présentation
        let wrapper = h1.parentNode.querySelector("#rnv-search-desc");
        if (text) {
            if (!wrapper) {
                wrapper = document.createElement("div");
                wrapper.id = "rnv-search-desc";
                wrapper.appendChild(document.createElement("p"));
                h1.parentNode.insertBefore(wrapper, h1.nextSibling);
            }
            wrapper.querySelector("p").textContent = text;
        }

        // Bouton "En savoir plus" → ancre vers la section de présentation
        let btn = h1.parentNode.querySelector("#rnv-search-btn");
        if (!btn) {
            const afterEl = wrapper || h1; // wrapper réutilisé : pas de re-requête DOM
            btn = document.createElement("button");
            btn.id = "rnv-search-btn";
            btn.type = "button";
            btn.className = "rnv-btn";
            btn.addEventListener("click", function () {
                var target = document.getElementById("rnv-section-presentation");
                if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
            });
            afterEl.parentNode.insertBefore(btn, afterEl.nextSibling);
        }
        btn.textContent = LINK_LABEL[lang] || LINK_LABEL.fr;
    }

    /* ---------- 3️⃣ Appliquer image + titre H1 pour un code effectif ---------- */
    function apply(code) {
        if (!code) return;
        currentCode = code;

        const h1 = getHeadingEl();
        if (h1) setHeadingTitle(h1, titleFor(code));
        applyDescription();

        // Le méga-scope réseau ne change QUE le titre, jamais les images.
        // Il n'a pas de scope propre pour les QuickLinks/fiches bibliothèque :
        // on les remet dans l'état du scope par défaut plutôt que de laisser
        // celui du dernier scope précis sélectionné.
        if (code === NETWORK_SCOPE) {
            updateScopeLinks(DEFAULT_SCOPE);
            return;
        }

        // Image de fond (barre de recherche)
        const bg = getBgEl();
        if (bg) {
            const file = MAP[code];
            if (file) {
                bg.style.backgroundImage    = `url('${IMG_PATH}${file}')`;
                bg.style.backgroundSize     = "cover";
                bg.style.backgroundPosition = "center"; // centrée dans les deux sens (avant : "top", qui coupait toujours le bas de l'image)
                bg.style.backgroundRepeat   = "no-repeat";
            } else {
                console.warn("Pas de mapping image pour le scope :", code);
            }
        }

        // Image de présentation (section #rnv-section-presentation)
        const presImg = document.getElementById("rnv-pres-img");
        if (presImg) {
            const presFile = PRES_MAP[code];
            if (presFile) presImg.src = IMG_PATH + presFile;
        }

        // Carte : URL du scope (toutes les bib. pour le défaut, une seule sinon)
        applyMap(code);

        // QuickLinks dynamiques (Sélections + Site web)
        updateScopeLinks(code);
    }

    /* ---------- QuickLinks dynamiques ---------- */

    /* Montre/cache les éléments selon le scope courant.
       [data-rnv-sel] : scope précis → uniquement le sien ; scope global → tous.
       [data-rnv-lib] : scope précis → sa fiche ; scope global → fiche __all__.
       Un seul passage document.querySelectorAll par groupe : "a-t-on une fiche
       dédiée à ce scope ?" se déduit de la liste déjà récupérée (.some), plutôt
       que de la re-demander au DOM avec un sélecteur recomposé. */
    function updateScopeLinks(code) {
        var sels = Array.from(document.querySelectorAll("[data-rnv-sel]"));
        var hasSpecificSel = sels.some(function (el) { return el.dataset.scope === code; });
        sels.forEach(function (el) {
            el.style.display = hasSpecificSel
                ? (el.dataset.scope === code ? "" : "none")
                : "";
        });

        var libs = Array.from(document.querySelectorAll("[data-rnv-lib]"));
        var hasSpecificLib = libs.some(function (el) { return el.dataset.scope === code; });
        libs.forEach(function (el) {
            el.style.display = hasSpecificLib
                ? (el.dataset.scope === code     ? "" : "none")
                : (el.dataset.scope === "__all__" ? "" : "none");
        });

    }

    /* Dispatch d'un code brut lu dans le DOM : « Ma Bibliothèque » -> scope par défaut */
    function handle(rawCode) {
        if (!rawCode) return;
        apply(rawCode === MY_LIBRARY_SCOPE ? DEFAULT_SCOPE : rawCode);
    }

    /* ---------- 4️⃣ Changement de périmètre : lire le CODE dans data-qa de l'option cliquée ---------- */
    document.addEventListener("click", function (e) {
        const item = e.target && e.target.closest ? e.target.closest(MENU_ITEM_SEL) : null;
        if (!item) return;
        const code = item.getAttribute("data-qa");
        if (!isHandled(code)) return;                  // ignore les menus sans rapport
        setTimeout(function () { handle(code); }, 50); // laisse Angular re-rendre, puis applique
    }, true);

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

    /* ---------- 5️⃣ Chargement : scope par défaut, puis ré-application si Angular recrée le bandeau ---------- */
    function initWhenReady() {
        const bg = getBgEl();
        const h1 = getHeadingEl();
        if (!bg && !h1) { setTimeout(initWhenReady, 300); return; }

        handle(DEFAULT_SCOPE);

        const root = document.querySelector(".custom-search-bar-container") || document.body;
        new MutationObserver(function () {
            if (!currentCode) return;
            const h = getHeadingEl();
            const hText = h && (getHeadingTextEl(h) || h).textContent;
            if (h && hText !== titleFor(currentCode)) apply(currentCode); // bandeau recréé
            // Re-injecte la description/bouton si Angular les a supprimés
            else if (h && (!h.parentNode.querySelector("#rnv-search-desc") ||
                           !h.parentNode.querySelector("#rnv-search-btn"))) applyDescription();
        }).observe(root, { childList: true, subtree: true });
    }

    /* ---------- 6️⃣ Retour à l'accueil (bouton "Accueil"/logo) : détection via navigation SPA ----------
       Ce script ne cible que la page d'accueil (l'URL n'y porte jamais de search_scope :
       elle a toujours la forme /nde/home?vid=...&lang=...). Cliquer sur "Accueil" ou le logo
       n'émet pas de clic sur un [role="menuitem"][data-qa] (section 4️⃣ ne peut donc pas le
       détecter) mais déclenche une navigation Angular Router, visible ici via l'History API. */
    function onSpaNavigation() {
        // Plusieurs tentatives échelonnées plutôt qu'un délai unique : le bandeau de recherche
        // (natif Angular) et le contenu de la homepage (notre HTML injecté séparément, dont les
        // QuickLinks data-rnv-sel) ne se re-rendent pas forcément sur le même tempo.
        // apply()/updateScopeLinks() ne font que réaffecter des styles : les répéter est inoffensif.
        [50, 200, 500, 1000].forEach(function (delay) {
            setTimeout(function () {
                if (!getBgEl() && !getHeadingEl()) return; // pas sur la page d'accueil : rien à faire
                currentCode = null; // invalide la mémorisation : on ne réapplique plus un scope obsolète
                handle(DEFAULT_SCOPE);
            }, delay);
        });
    }
    ["pushState", "replaceState"].forEach(function (method) {
        const original = history[method];
        history[method] = function () {
            const result = original.apply(this, arguments);
            onSpaNavigation();
            return result;
        };
    });
    window.addEventListener("popstate", onSpaNavigation);

    /* ---------- 7️⃣ Contenu de la homepage injecté après coup ----------
       initWhenReady() n'attend que le bandeau de recherche (natif Angular). Le contenu de la
       homepage (notre HTML, avec les <li data-rnv-sel> masqués au départ et les fiches
       data-rnv-lib) est injecté séparément et peut arriver APRÈS : updateScopeLinks() ne
       trouvait alors rien à afficher, et les sélections restaient masquées jusqu'au
       rechargement. On surveille donc l'arrivée de ces éléments et on réapplique le scope.
       Un seul appel par image affichée (requestAnimationFrame), même si Angular modifie
       la page en rafale. */
    var rescanPending = false;
    var rescanObserver = new MutationObserver(function (mutations) {
        if (rescanPending) return;
        var found = mutations.some(function (m) {
            return Array.prototype.some.call(m.addedNodes, function (n) {
                return n.nodeType === 1 && (n.matches("[data-rnv-sel], [data-rnv-lib]") ||
                       !!n.querySelector("[data-rnv-sel], [data-rnv-lib]"));
            });
        });
        if (!found) return;
        rescanPending = true;
        requestAnimationFrame(function () {
            rescanPending = false;
            updateScopeLinks(currentCode || DEFAULT_SCOPE);
        });
    });
    // Prudence : si le script s'exécute avant que <body> existe, on attend qu'il soit prêt
    function startRescanObserver() {
        rescanObserver.observe(document.body, { childList: true, subtree: true });
    }
    if (document.body) startRescanObserver();
    else document.addEventListener("DOMContentLoaded", startRescanObserver);

    // démarrage
    initWhenReady();
})();