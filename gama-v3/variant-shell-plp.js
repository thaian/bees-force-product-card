/**
 * Vila Nova PLP — category chips + tray (Figma catalog homepage / categories tray / category PLP).
 */
const VariantShellPlp = (() => {
  const ALL_ID = "__ALL__";
  const CHIP_LIMIT = 5;

  /** @type {string} */
  let activeCategoryId = ALL_ID;

  /** @type {AbortController|null} */
  let plpAbort = null;

  function resetForPartner() {
    activeCategoryId = ALL_ID;
    plpAbort?.abort();
    plpAbort = null;
  }

  function categoryOf(row) {
    return (row.class_leaf || row.categoria || "").trim();
  }

  function buildCategoryIndex(catalog) {
    /** @type {Map<string, number>} */
    const counts = new Map();
    for (const row of catalog) {
      const cat = categoryOf(row);
      if (!cat) continue;
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ id: name, name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }

  function displayCategoryName(classLeaf) {
    return VariantShellPlpI18n.categoryName(classLeaf);
  }

  function abbrevCategory(name) {
    if (name.length <= 28) return name;
    return `${name.slice(0, 26)}…`;
  }

  function chipInitial(name) {
    const words = name.split(/\s+/).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return (name[0] || "?").toUpperCase();
  }

  function triggerListRefresh() {
    const search = document.getElementById("product-search");
    if (search) search.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function setCategoryViewUi(toolbar, categoriesEl, titleRow, plpTitle, categoryId, categories) {
    const isAll = categoryId === ALL_ID;
    const filters = document.getElementById("plp-filters");
    filters?.classList.toggle("plp-filters--hidden", !isAll);
    toolbar.classList.toggle("phone__toolbar--category-view", !isAll);
    titleRow.classList.toggle("plp-title-row--visible", !isAll);
    if (!isAll) {
      const match = categories.find((c) => c.id === categoryId);
      plpTitle.textContent = match ? displayCategoryName(match.name) : categoryId;
    }
    categoriesEl.querySelectorAll(".plp-category-chip").forEach((btn) => {
      const id = btn.dataset.categoryId;
      const active = id === categoryId || (isAll && id === ALL_ID);
      btn.classList.toggle("plp-category-chip--active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      if (btn.getAttribute("role") === "tab") {
        btn.setAttribute("aria-selected", active ? "true" : "false");
      }
    });
  }

  function renderCategoryChips(container, categories, onPick) {
    container.replaceChildren();
    const scroll = document.createElement("div");
    scroll.className = "plp-categories__scroll";
    scroll.setAttribute("role", "tablist");
    scroll.setAttribute("aria-label", VariantShellPlpI18n.t("productCategoriesAria"));

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "plp-category-chip";
    allBtn.dataset.categoryId = ALL_ID;
    allBtn.setAttribute("role", "tab");
    allBtn.innerHTML = `<span class="plp-category-chip__icon" aria-hidden="true">∗</span><span class="plp-category-chip__label">${VariantShellPlpI18n.t("allProducts")}</span>`;
    allBtn.addEventListener("click", () => onPick(ALL_ID));
    scroll.append(allBtn);

    categories.slice(0, CHIP_LIMIT).forEach((cat) => {
      const label = displayCategoryName(cat.name);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "plp-category-chip";
      btn.dataset.categoryId = cat.id;
      btn.setAttribute("role", "tab");
      btn.innerHTML = `<span class="plp-category-chip__icon" aria-hidden="true">${chipInitial(label)}</span><span class="plp-category-chip__label">${abbrevCategory(label)}</span>`;
      btn.title = label;
      btn.addEventListener("click", () => onPick(cat.id));
      scroll.append(btn);
    });

    const moreBtn = document.createElement("button");
    moreBtn.type = "button";
    moreBtn.className = "plp-category-chip plp-category-chip--more";
    moreBtn.dataset.categoryId = "__MORE__";
    moreBtn.setAttribute("type", "button");
    moreBtn.setAttribute("aria-haspopup", "dialog");
    moreBtn.innerHTML = `<span class="plp-category-chip__icon" aria-hidden="true">▦</span><span class="plp-category-chip__label">${VariantShellPlpI18n.t("showMore")}</span>`;
    moreBtn.addEventListener("click", () => onPick("__MORE__"));
    scroll.append(moreBtn);

    container.append(scroll);
  }

  function wireCategoryTray(tray, categories, onPick) {
    const list = tray.querySelector(".category-tray__list");
    const closeBtn = tray.querySelector(".category-tray__close");
    const dimmer = tray.querySelector(".category-tray__dimmer");
    const title = tray.querySelector(".category-tray__title");
    if (title) title.textContent = VariantShellPlpI18n.t("trayTitle");
    if (closeBtn) closeBtn.setAttribute("aria-label", VariantShellPlpI18n.t("closeTray"));

    list.replaceChildren();

    const allLi = document.createElement("li");
    allLi.className = "category-tray__item";
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "category-tray__btn";
    allBtn.dataset.categoryId = ALL_ID;
    allBtn.innerHTML = `<span>${VariantShellPlpI18n.t("allProducts")}</span>`;
    allBtn.addEventListener("click", () => {
      onPick(ALL_ID);
      closeTray();
    });
    allLi.append(allBtn);
    list.append(allLi);

    categories.forEach((cat) => {
      const label = displayCategoryName(cat.name);
      const li = document.createElement("li");
      li.className = "category-tray__item";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-tray__btn";
      btn.dataset.categoryId = cat.id;
      btn.innerHTML = `<span>${label}</span><span class="category-tray__meta">${VariantShellPlpI18n.t("categoryCount", cat.count)}</span>`;
      btn.addEventListener("click", () => {
        onPick(cat.id);
        closeTray();
      });
      li.append(btn);
      list.append(li);
    });

    function openTray() {
      tray.hidden = false;
      requestAnimationFrame(() => tray.classList.add("category-tray--open"));
      tray.setAttribute("aria-hidden", "false");
    }

    function closeTray() {
      tray.classList.remove("category-tray--open");
      tray.setAttribute("aria-hidden", "true");
      window.setTimeout(() => {
        if (!tray.classList.contains("category-tray--open")) tray.hidden = true;
      }, 260);
    }

    closeBtn?.addEventListener("click", closeTray);
    dimmer?.addEventListener("click", closeTray);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && tray.classList.contains("category-tray--open")) closeTray();
    });

    return {
      openTray,
      closeTray,
      syncSelection(categoryId) {
        list.querySelectorAll(".category-tray__btn").forEach((btn) => {
          btn.classList.toggle("category-tray__btn--selected", btn.dataset.categoryId === categoryId);
        });
      },
    };
  }

  function ensureScrollCategoryTitle(scroll) {
    scroll.querySelector(".plp-scroll-title")?.remove();
  }

  async function initUi(catalog, listConfig) {
    resetForPartner();
    plpAbort = new AbortController();
    const { signal } = plpAbort;

    const categoriesEl = document.getElementById("plp-categories");
    const titleRow = document.getElementById("plp-title-row");
    const plpTitle = document.getElementById("plp-title");
    const backBtn = document.getElementById("plp-back");
    const tray = document.getElementById("category-tray");
    const toolbar = document.getElementById("phone-toolbar");
    const scroll = document.getElementById("phone-scroll");

    const categories = buildCategoryIndex(catalog);
    let trayApi = null;

    function selectCategory(id) {
      if (id === "__MORE__") {
        trayApi?.openTray();
        return;
      }
      activeCategoryId = id;
      setCategoryViewUi(toolbar, categoriesEl, titleRow, plpTitle, id, categories);
      trayApi?.syncSelection(id);
      triggerListRefresh();
    }

    VariantShellPlpI18n.applyPlpChromeLabels();
    backBtn?.addEventListener("click", () => selectCategory(ALL_ID), { signal });

    renderCategoryChips(categoriesEl, categories, selectCategory);
    trayApi = wireCategoryTray(tray, categories, selectCategory);
    setCategoryViewUi(toolbar, categoriesEl, titleRow, plpTitle, activeCategoryId, categories);

    const onLocale = () => {
      if (signal.aborted) return;
      VariantShellPlpI18n.applyTopNavChrome();
      VariantShellPlpI18n.applyPlpChromeLabels();
      renderCategoryChips(categoriesEl, categories, selectCategory);
      trayApi = wireCategoryTray(tray, categories, selectCategory);
      setCategoryViewUi(toolbar, categoriesEl, titleRow, plpTitle, activeCategoryId, categories);
    };
    window.addEventListener("preview-locale-change", onLocale, { signal });

    const searchSubmit = document.getElementById("search-submit");
    const productSearch = document.getElementById("product-search");
    searchSubmit?.addEventListener(
      "click",
      () => {
        productSearch?.dispatchEvent(new Event("input", { bubbles: true }));
      },
      { signal },
    );
    VariantShellPlpI18n.applyTopNavChrome();
    VariantShellPlpI18n.applyPlpChromeLabels();

    ProductCardPreview.initCatalogList({
      ...listConfig,
      catalogRowFilter: listConfig.rowFilter,
      rowFilter: (row) => {
        if (!listConfig.rowFilter(row)) return false;
        if (activeCategoryId === ALL_ID) return true;
        return categoryOf(row) === activeCategoryId;
      },
      onAfterRender: () => {
        ensureScrollCategoryTitle(scroll);
      },
    });
  }

  return { initUi, resetForPartner };
})();