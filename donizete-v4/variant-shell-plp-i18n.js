/** Agnostic partner shell — PLP chrome copy keys. */
const VariantShellPlpI18n = (() => {
  /** BEES One `class_leaf` (en) → rótulo PT no PLP. Id interno permanece em inglês. */
  const CATEGORY_PT = {
    Beer: "Cerveja",
    Batteries: "Pilhas e baterias",
    "Biscuits & Cookies": "Biscoitos e bolachas",
    "Canned Fish": "Peixes enlatados",
    Chocolate: "Chocolate",
    Cigarettes: "Cigarros",
    "Cleaning Tools": "Utensílios de limpeza",
    "Cooking Oil & Vinegar": "Óleos e vinagres",
    "Cat Food": "Ração para gatos",
    "Deodorants & Antiperspirants": "Desodorantes e antitranspirantes",
    Diapers: "Fraldas",
    "Dog Food": "Ração para cães",
    "Fabric Softeners": "Amaciantes",
    Gin: "Gin",
    "Gummy & Chewy Candy": "Balas e gomas",
    "Hair Coloring": "Coloração capilar",
    "Ice Cream": "Sorvetes",
    "Lamps & Lamp Shades": "Lâmpadas e abajures",
    "Laundry Detergents": "Detergentes para roupa",
    "Menstrual Products": "Produtos menstruais",
    Mouthwash: "Enxaguante bucal",
    "Nail Care": "Cuidados com as unhas",
    Pasta: "Massas",
    "Sandals & Slippers": "Sandálias e chinelos",
    "Sauces & Condiments": "Molhos e condimentos",
    "Shampoos & Conditioners": "Shampoos e condicionadores",
    "Soaps & Shower Gels": "Sabonetes e geis de banho",
    Tequila: "Tequila",
    Toothpaste: "Creme dental",
    "Toilet Papers": "Papel higiênico",
    "Trash Bags": "Sacos de lixo",
    Vodka: "Vodca",
    Water: "Água",
    Whisky: "Uísque",
    Wine: "Vinho",
  };

  const PARTNER_STORE_KEYS = new Set(["storeName", "storeLegal", "storeVisitId"]);

  let partnerChrome = null;

  function setPartnerChrome(chrome) {
    partnerChrome = chrome || null;
    applyTopNavChrome();
  }

  function chromeField(key) {
    if (!partnerChrome) return null;
    const lang = getLang();
    return partnerChrome[`${key}${lang === "pt" ? "Pt" : "En"}`] ?? partnerChrome[key] ?? null;
  }

  const MESSAGES = {
    en: {
      storeName: "Partner catalog",
      storeLegal: "PARTNER DISTRIBUTOR",
      storeVisitId: "Visit ID · variant attributes (shell)",
      searchPlaceholder: "Search products",
      searchProducts: "Search products",
      searchSubmit: "Search",
      topNavBack: "Back",
      productsHeading: "Products",
      filter: "Filter",
      allProducts: "All products",
      showMore: "Categories",
      trayTitle: "Product categories",
      productCategoriesAria: "Product categories",
      closeTray: "Close",
      backToCatalog: "Back to all products",
      categoryCount: (n) => `${n} SKUs`,
      plpToolbarCategory: (name, shown, total) => `${name} · ${shown} of ${total}`,
      catalogScriptsError:
        "Preview scripts did not load. Run ./serve.command from bees-force-new-product-card.",
      catalogLoadError: (msg) => `Could not load catalog: ${msg}`,
      catalogEmpty:
        "No products in the catalog yet. Export a partner CSV and run scripts/build-catalog-embed.py.",
    },
    pt: {
      storeName: "Catálogo parceiro",
      storeLegal: "DISTRIBUIDOR PARCEIRO",
      storeVisitId: "ID da visita · atributos por variante (shell)",
      searchPlaceholder: "Buscar produtos",
      searchProducts: "Buscar produtos",
      searchSubmit: "Buscar",
      topNavBack: "Voltar",
      productsHeading: "Produtos",
      filter: "Filtrar",
      allProducts: "Todos os produtos",
      showMore: "Categorias",
      trayTitle: "Categorias de produtos",
      productCategoriesAria: "Categorias de produtos",
      closeTray: "Fechar",
      backToCatalog: "Voltar para todos os produtos",
      categoryCount: (n) => `${n} itens`,
      plpToolbarCategory: (name, shown, total) => `${name} · ${shown} de ${total}`,
      catalogScriptsError:
        "Scripts do preview não carregaram. Execute ./serve.command na pasta bees-force-new-product-card.",
      catalogLoadError: (msg) => `Não foi possível carregar o catálogo: ${msg}`,
      catalogEmpty:
        "Nenhum produto no catálogo ainda. Exporte o CSV do parceiro e rode scripts/build-catalog-embed.py.",
    },
  };

  function getLang() {
    return typeof ProductCardI18n !== "undefined" && ProductCardI18n.getLang() === "pt" ? "pt" : "en";
  }

  function t(key, ...args) {
    const lang = getLang();
    const val = MESSAGES[lang][key] ?? MESSAGES.en[key];
    if (typeof val === "function") return val(...args);
    return val ?? key;
  }

  function categoryName(classLeaf) {
    if (!classLeaf) return "";
    if (getLang() === "pt") return CATEGORY_PT[classLeaf] ?? classLeaf;
    return classLeaf;
  }

  function applyTopNavChrome() {
    const map = {
      storeName: ".force-top-nav__title",
      storeLegal: ".force-top-nav__legal",
      storeVisitId: ".force-top-nav__visit-id",
      searchProducts: ".force-search .visually-hidden",
      searchPlaceholder: "#product-search",
      searchSubmit: "#search-submit",
      topNavBack: ".force-top-nav__back",
    };
    Object.entries(map).forEach(([key, sel]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const fromPartner =
        PARTNER_STORE_KEYS.has(key) ? chromeField(key) : null;
      const val = fromPartner || t(key);
      if (key === "searchPlaceholder") el.setAttribute("placeholder", val);
      else if (key === "searchSubmit" || key === "topNavBack") el.setAttribute("aria-label", val);
      else el.textContent = val;
    });
  }

  function applyPlpA11y() {
    document.getElementById("plp-categories")?.setAttribute("aria-label", t("productCategoriesAria"));
    document.getElementById("plp-back")?.setAttribute("aria-label", t("backToCatalog"));
    document.getElementById("category-tray-close")?.setAttribute("aria-label", t("closeTray"));
  }

  function applyPlpChromeLabels() {
    document.querySelectorAll("[data-vn-i18n]").forEach((el) => {
      const key = el.getAttribute("data-vn-i18n");
      if (!key || PARTNER_STORE_KEYS.has(key)) return;
      const val = t(key);
      if (val) el.textContent = val;
    });
    const trayTitle = document.getElementById("category-tray-title");
    if (trayTitle) trayTitle.textContent = t("trayTitle");
    applyTopNavChrome();
    applyPlpA11y();
  }

  return { t, categoryName, applyTopNavChrome, applyPlpChromeLabels, applyPlpA11y, setPartnerChrome };
})();