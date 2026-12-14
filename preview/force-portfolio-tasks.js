/**
 * Portfolio Tasks → task detail → catalog (Start order).
 * Figma: 75ujxScpbSj3k6RqMH6bqU nodes 2:3908 (list), 2:4285 (detail).
 */
const ForcePortfolioTasks = (() => {
  let catalogStarter = null;
  let catalogStarted = false;
  let tasksBundle = null;
  /** @type {((item: { sku?: string, name?: string, imageUrl?: string }, index: number) => object | null) | null} */
  let detailProductResolver = null;
  let activeTaskId = null;
  let tasks = [];
  let visitMeta = {};
  let chromeEl = null;
  let navbarEl = null;

  function $(id) {
    return document.getElementById(id);
  }

  function phone() {
    return document.querySelector(".phone--force-catalog");
  }

  function scrollViewportEl() {
    return $("phone-scroll");
  }

  function scrollEl() {
    return $("phone-scroll-main") || scrollViewportEl();
  }

  function resetPhoneScroll() {
    const scroll = scrollViewportEl();
    if (!scroll) return;
    scroll.scrollTop = 0;
    if (typeof scroll.scrollTo === "function") scroll.scrollTo(0, 0);
  }

  function t(key) {
    return ForcePortfolioTasksI18n.t(key);
  }

  function previewBase() {
    return location.protocol === "file:" ? "../preview/" : "preview/";
  }

  function asset(file) {
    return `${previewBase()}force-portfolio-tasks/assets/${file}`;
  }

  function taskImageSrc(file) {
    if (!file) return "";
    if (/^https?:\/\//i.test(file)) return file;
    return asset(file);
  }

  function setView(view) {
    const el = phone();
    if (!el) return;
    el.classList.remove("phone--view-tasks", "phone--view-task-detail", "phone--view-catalog");
    el.classList.add(`phone--view-${view}`);
    el.dataset.forceView = view;

    const searchWrap = $("fpt-search-wrap");
    if (searchWrap) searchWrap.hidden = view !== "task-detail";

    if (navbarEl) navbarEl.hidden = view === "catalog";
    if (chromeEl) chromeEl.hidden = view === "catalog";

    const toolbar = $("phone-toolbar");
    const plpScrollHead = $("phone-plp-scroll-head");
    if (toolbar) toolbar.hidden = view !== "catalog";
    if (plpScrollHead) plpScrollHead.hidden = view !== "catalog";

    requestAnimationFrame(() => {
      resetPhoneScroll();
    });
  }

  function progressBar(label, pct) {
    const safe = Math.max(0, Math.min(100, pct || 0));
    return `<div class="fpt-task__progress" aria-hidden="true">
      <div class="fpt-task__progress-track"><div class="fpt-task__progress-fill" style="width:${safe}%"></div></div>
      <span class="fpt-task__progress-label">${label}</span>
    </div>`;
  }

  function metaRow(coins, expires) {
    return `<div class="fpt-task__meta">
      <span class="fpt-task__meta-item"><img src="${asset("reward-coin.png")}" alt="" />${coins}</span>
      <span class="fpt-task__meta-item"><img src="${asset("icon-clock.svg")}" alt="" />${expires}</span>
    </div>`;
  }

  function checkboxHtml() {
    return `<div class="fpt-task__check" aria-hidden="true"><div class="fpt-task__check-box"></div></div>`;
  }

  function renderProductTask(task) {
    return `<div class="fpt-task" data-task-id="${task.id}">
      <div class="fpt-task__main">
        <div class="fpt-task__row">
          <div class="fpt-task__img-56"><img src="${taskImageSrc(task.image)}" alt="" /></div>
          <div class="fpt-task__body">
            <p class="fpt-task__name">${task.productName}</p>
            <div class="fpt-task__details">
              <span>${task.sku}</span><span>•</span><span>${task.pack}</span><span>•</span><span>${task.volume}</span>
            </div>
            <div class="fpt-task__pricing"><strong>${task.price}</strong><span>${task.unitPrice}</span></div>
          </div>
          ${checkboxHtml()}
        </div>
        ${progressBar(task.progress.label, task.progress.pct)}
        ${metaRow(task.coins, task.expires)}
      </div>
    </div>`;
  }

  function renderCampaignTask(task) {
    const imgs = (task.images || [])
      .map((f) => `<div class="fpt-task__stack-img"><img src="${taskImageSrc(f)}" alt="" /></div>`)
      .join("");
    const openable = task.openable ? "fpt-task--link" : "";
    const tag = task.openable ? "button" : "div";
    const type = task.openable ? ' type="button"' : "";
    return `<${tag} class="fpt-task ${openable}" data-task-id="${task.id}"${type}>
      <div class="fpt-task__main">
        <div class="fpt-task__row">
          <div class="fpt-task__stack">${imgs}<span class="fpt-task__stack-more">${task.extraCount || ""}</span></div>
          <p class="fpt-task__title-only">${task.title}</p>
          ${checkboxHtml()}
        </div>
        ${progressBar(task.progress.label, task.progress.pct)}
        ${metaRow(task.coins, task.expires)}
      </div>
    </${tag}>`;
  }

  function renderTaskList() {
    const scroll = scrollEl();
    if (!scroll) return;
    const cards = tasks
      .map((task) => (task.kind === "product" ? renderProductTask(task) : renderCampaignTask(task)))
      .join("");
    scroll.innerHTML = `<div class="fpt-list">
      <header class="fpt-list__title">
        <img src="${asset("stopwatch.png")}" alt="" />
        <h2>${t("portfolioTasks")}</h2>
      </header>
      <p class="fpt-excellence">${t("excellence")}</p>
      ${cards}
    </div>`;

    resetPhoneScroll();

    scroll.querySelectorAll(".fpt-task--link").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-task-id");
        const task = tasks.find((x) => x.id === id);
        if (task?.openable) openTaskDetail(task);
      });
    });
  }

  function partnerDefaultSeller() {
    const id = typeof ForcePartnerRuntime !== "undefined" ? ForcePartnerRuntime.getActiveId() : null;
    const partner = typeof ForcePartnerRuntime !== "undefined" ? ForcePartnerRuntime.getPartner(id) : null;
    return partner?.chrome?.defaultSeller || t("sellerPlaceholder");
  }

  function variantOptionPills(selected) {
    const opts = [t("variantUnit"), t("variantDisplay"), t("variantBox")];
    const selectedLabel =
      selected === "Unit" || selected === "Unidade"
        ? t("variantUnit")
        : selected === "Display"
          ? t("variantDisplay")
          : selected === "Box" || selected === "Caixa"
            ? t("variantBox")
            : selected;
    return opts
      .map((label) => {
        const on = label === selectedLabel;
        return `<button type="button" class="fpt-pdp-variant${on ? " fpt-pdp-variant--selected" : ""}" disabled>${label}</button>`;
      })
      .join("");
  }

  function mountDetailProductCards(host, catalogProducts, group) {
    const tpl = document.getElementById("tpl-product-card");
    if (!tpl || !host) return;

    const iconBase = "icons/";
    let items =
      Array.isArray(catalogProducts) && catalogProducts.length
        ? catalogProducts
        : [{}, {}];
    if (typeof ForcePedPurchase !== "undefined" && group) {
      items = ForcePedPurchase.enrichProductsForGroup(items, group);
    }

    const canUseCatalogCard =
      typeof detailProductResolver === "function" &&
      typeof ProductCardPreview !== "undefined" &&
      typeof ProductCardPreview.buildCard === "function";

    items.forEach((item, itemIndex) => {
      if (canUseCatalogCard) {
        const cardData = detailProductResolver(item, itemIndex);
        if (cardData) {
          const card = ProductCardPreview.buildCard(tpl, cardData);
          card.classList.add("fpt-detail-pdp-card");
          if (typeof ProductCardI18n !== "undefined") ProductCardI18n.applyCardChrome(card);
          host.appendChild(card);
          return;
        }
      }

      const frag = tpl.content.cloneNode(true);
      const card = frag.querySelector(".product-card");
      card.classList.add("fpt-detail-pdp-card");

      const useCatalog = item && item.name;
      frag.querySelector(".product-card__name").textContent = useCatalog
        ? item.name
        : t("productNamePlaceholder");
      const codes = frag.querySelector(".product-card__codes");
      if (useCatalog && item.sku) {
        codes.innerHTML = t("productCode", item.sku);
      } else {
        codes.innerHTML = t("productCodesPlaceholder");
      }
      const sellerText = useCatalog
        ? item.seller || partnerDefaultSeller()
        : t("sellerPlaceholder");
      frag.querySelector(".seller-name").textContent = sellerText;

      const compactLayout =
        typeof ProductCardLayout !== "undefined" && ProductCardLayout.isCompact();
      const logistics = frag.querySelector(".product-card__logistics");
      const sellerRow = frag.querySelector(".product-card__seller");
      if (compactLayout && logistics) {
        if (sellerRow) sellerRow.hidden = true;
        logistics.hidden = false;
        logistics.querySelector(".logistics-container").textContent = "12 × 1 l bottle";
        const sellerLabel = logistics.querySelector(".logistics-seller-label");
        if (sellerLabel && typeof ProductCardI18n !== "undefined") {
          sellerLabel.textContent = ProductCardI18n.t("logisticsSellerLabel");
        }
        logistics.querySelector(".logistics-seller-name").textContent = sellerText;
      }

      const variants = frag.querySelector(".product-card__variants");
      variants.hidden = false;
      variants.className = "product-card__variants fpt-pdp-variants";
      variants.innerHTML = variantOptionPills(t("variantUnit"));

      const attrs = frag.querySelector(".product-card__attrs");
      if (compactLayout) {
        attrs.hidden = true;
        attrs.replaceChildren();
      } else {
        attrs.hidden = false;
        attrs.innerHTML = `
        <motionspan class="fpt-pdp-attr"><span class="fpt-pdp-attr__label">Pack</span><span class="fpt-pdp-attr__value">1x12 Unités</span></motionspan>
        <motionspan class="fpt-pdp-attr"><span class="fpt-pdp-attr__label">Container</span><span class="fpt-pdp-attr__value">Bottle 200 ml</span></motionspan>
        <motionspan class="fpt-pdp-attr"><span class="fpt-pdp-attr__label">ABV</span><span class="fpt-pdp-attr__value">5.0</span></motionspan>`
          .replace(/motionspan/g, "span");
      }

      const deals = frag.querySelector(".product-card__deals");
      deals.hidden = false;
      const i18n = typeof ProductCardI18n !== "undefined" ? ProductCardI18n : null;
      deals.innerHTML = useCatalog
        ? `<span class="chip chip--task">${t("pedProgramChip")}</span>`
        : `
        <span class="chip chip--task">${i18n ? i18n.t("tagTask") : "Task"}</span>
        <span class="chip chip--points">${i18n ? i18n.t("tagPointsOffer") : "Points offer"}</span>
        <span class="chip chip--discount">x% off</span>
        <span class="chip chip--returnable">${i18n ? i18n.t("tagReturnable") : "Returnable"}</span>`;

      const photo = frag.querySelector(".product-card__photo");
      if (photo && item.imageUrl) {
        photo.src = item.imageUrl;
        photo.classList.remove("product-card__photo--placeholder");
      } else if (photo) photo.src = `${iconBase}icon-package.svg`;

      frag.querySelector(".price-total").textContent = "R$ 9,59";
      frag.querySelector(".price-unit").textContent = "R$ 8,63/un";
      frag.querySelector(".quantifier__value").textContent = "0";
      const lastEl = frag.querySelector(".last-purchase");
      const lastText =
        useCatalog && typeof ForcePedPurchase !== "undefined"
          ? ForcePedPurchase.lastForDetailItem(item)
          : typeof ProductCardI18n !== "undefined"
            ? ProductCardI18n.formatLastPurchaseFromParts(3, 3)
            : "";
      if (lastText) {
        lastEl.textContent = lastText;
        lastEl.hidden = false;
      } else {
        lastEl.textContent = "";
        lastEl.hidden = true;
      }
      frag.querySelector(".stock-value").textContent = "000";

      const cardNode = frag.querySelector(".product-card");
      if (cardNode && typeof ProductCardI18n !== "undefined") ProductCardI18n.applyCardChrome(cardNode);
      host.appendChild(frag);
    });
  }

  function renderDetailGroup(g, index) {
    const open = g.open !== false && index === 0;
    return `<section class="fpt-detail-pdp" data-group="${index}">
      <button type="button" class="fpt-detail-pdp__head" data-acc="${index}" aria-expanded="${open}">
        <span class="fpt-detail-pdp__title">${g.title}</span>
        <span class="fpt-detail-pdp__chev fpt-detail-pdp__chev--${open ? "down" : "up"}" aria-hidden="true"></span>
      </button>
      <div class="fpt-detail-pdp__panel" ${open ? "" : "hidden"}>
        <div class="fpt-detail-conds">
          <div class="fpt-detail-conds__labels" aria-hidden="true">
            <span>${t("conditionsLabel")}</span>
            <span>${t("progressLabel")}</span>
          </div>
          <div class="fpt-detail-conds__values">
            <span>${g.conditions}</span>
            <span class="fpt-detail-conds__progress">${g.groupProgress}</span>
          </div>
        </div>
        <div class="fpt-detail-pdp__products" data-products="${index}"></div>
      </div>
    </section>`;
  }

  function openTaskDetail(task) {
    activeTaskId = task?.id ?? null;
    setView("task-detail");
    const scroll = scrollEl();
    if (!scroll || !task.detail) return;
    const d = task.detail;
    const groups = (d.groups || []).map((g, i) => renderDetailGroup(g, i)).join("");

    scroll.innerHTML = `
      <div class="fpt-detail-bar">
        <button type="button" id="fpt-detail-back" aria-label="${t("detailBack")}">←</button>
        <h2>${t("taskDetails")}</h2>
      </div>
      <div class="fpt-detail-hero">
        <div class="fpt-detail-hero__meta">
          <span><img src="${asset("icon-clock.svg")}" alt="" width="12" height="12" /> ${task.expires}</span>
          <span><img src="${asset("reward-coin.png")}" alt="" width="12" height="12" /> ${task.coins}</span>
        </div>
        <p class="fpt-detail-hero__eyebrow">${d.programEyebrow}</p>
        <h3 class="fpt-detail-hero__title">${d.programTitle}</h3>
        <p class="fpt-detail-hero__desc">${d.description}</p>
        ${progressBar(d.progress.label, d.progress.pct)}
      </div>
      <section class="fpt-detail-offer">
        <h3 class="fpt-detail-offer__title">${d.offerTitle}</h3>
        <p class="fpt-detail-offer__hint">${d.offerSubtitle}</p>
      </section>
      ${groups}`;

    const catalogProducts = d.products || [];
    scroll.querySelectorAll(".fpt-detail-pdp__products").forEach((host, index) => {
      const group = d.groups?.[index];
      let slice = group?.products?.length ? group.products : [];
      if (!slice.length && group?.skus?.length && catalogProducts.length) {
        const bySku = new Map(catalogProducts.map((p) => [String(p.sku).trim(), p]));
        slice = group.skus.map((sku) => bySku.get(String(sku).trim())).filter(Boolean);
      }
      if (!slice.length && catalogProducts.length) {
        const perGroup = Math.max(1, Math.ceil(catalogProducts.length / (d.groups?.length || 1)));
        slice = catalogProducts.slice(index * perGroup, index * perGroup + perGroup);
      }
      if (!slice.length) {
        mountDetailProductCards(host);
        return;
      }
      mountDetailProductCards(host, slice, group);
    });

    $("fpt-detail-back")?.addEventListener("click", () => openTasksHome());
    requestAnimationFrame(() => resetPhoneScroll());

    scroll.querySelectorAll(".fpt-detail-pdp__head").forEach((head) => {
      head.addEventListener("click", () => {
        const panel = head.nextElementSibling;
        const open = panel?.hidden;
        panel.hidden = !open;
        head.setAttribute("aria-expanded", open ? "true" : "false");
        const chev = head.querySelector(".fpt-detail-pdp__chev");
        if (chev) {
          chev.classList.toggle("fpt-detail-pdp__chev--down", open);
          chev.classList.toggle("fpt-detail-pdp__chev--up", !open);
        }
      });
    });
  }

  function openTasksHome() {
    activeTaskId = null;
    setView("tasks");
    renderTaskList();
  }

  function resolvePedData() {
    if (tasksBundle) {
      const langEn = typeof ProductCardI18n !== "undefined" && ProductCardI18n.getLang() === "en";
      return {
        visit: (langEn ? tasksBundle.visitEn : tasksBundle.visitPt) || tasksBundle.visit || {},
        tasks: (langEn ? tasksBundle.tasksEn : tasksBundle.tasksPt) || tasksBundle.tasks || [],
      };
    }
    const data = typeof ForcePortfolioTasksData !== "undefined" ? ForcePortfolioTasksData : {};
    return {
      visit: data.visit && typeof data.visit === "object" ? data.visit : {},
      tasks: Array.isArray(data.tasks) ? data.tasks : [],
    };
  }

  function reloadTasksFromData() {
    const data = resolvePedData();
    tasks = data.tasks || [];
    visitMeta = { ...(data.visit || {}) };
    if (typeof ForcePedPurchase !== "undefined") {
      ForcePedPurchase.invalidate();
      ForcePedPurchase.rebuildFromTasks(tasks);
    }
    syncClientName();
    refreshLocalizedChrome();
  }

  function applyTasksFromGlobal() {
    reloadTasksFromData();
  }

  function setTasksBundle(bundle) {
    tasksBundle = bundle;
    reloadTasksFromData();
  }

  let catalogPartnerId = null;

  function resetCatalogSession() {
    catalogStarted = false;
    catalogPartnerId = null;
  }

  function reloadTasksFromGlobal() {
    tasksBundle = null;
    reloadTasksFromData();
    const view = phone()?.dataset.forceView || "tasks";
    if (view === "tasks") renderTaskList();
    else if (view === "task-detail" && activeTaskId) {
      const task = tasks.find((x) => x.id === activeTaskId);
      if (task) openTaskDetail(task);
    }
  }

  function refreshLocalizedChrome() {
    $("fpt-visit-back")?.setAttribute("aria-label", t("detailBack"));
    $("fpt-detail-back")?.setAttribute("aria-label", t("detailBack"));

    const summary = navbarEl?.querySelector(".fpt-navbar__summary > span:first-child");
    if (summary) {
      summary.innerHTML = `${t("progressPrefix")} <strong>${visitMeta.progressTasks} ${t("progressTasksSuffix")}</strong>`;
    }
    const coins = navbarEl?.querySelector(".fpt-navbar__coins");
    if (coins) coins.textContent = visitMeta.coinsEarned || "";

    const navKeys = ["navHome", "navClients", "navOrders", "navPerformance", "navMenu"];
    navbarEl?.querySelectorAll(".fpt-bottom-nav__item > span").forEach((span, i) => {
      if (navKeys[i]) span.textContent = t(navKeys[i]);
    });
    const bottomNav = navbarEl?.querySelector(".fpt-bottom-nav");
    if (bottomNav) bottomNav.setAttribute("aria-label", t("navMain"));

    const start = $("force-start-order");
    if (start) {
      const badge = start.querySelector(".fpt-btn__badge");
      start.textContent = t("startOrder");
      if (badge) start.prepend(badge);
    }
    const finish = $("force-finish-visit");
    if (finish) {
      const badge = finish.querySelector(".fpt-btn__badge");
      finish.textContent = t("finishVisit");
      if (badge) finish.appendChild(badge);
    }

    const searchLabel = chromeEl?.querySelector("#fpt-search-wrap .visually-hidden");
    const searchInput = chromeEl?.querySelector("#fpt-search-wrap input");
    if (searchLabel) searchLabel.textContent = t("searchProducts");
    if (searchInput) searchInput.placeholder = t("searchProducts");

    if (typeof ForcePartnerChrome !== "undefined") ForcePartnerChrome.applyTopNavBack();
  }

  function openCatalog() {
    setView("catalog");
    const activeId =
      typeof ForcePartnerRuntime !== "undefined" ? ForcePartnerRuntime.getActiveId() : null;
    const partnerChanged = Boolean(activeId && catalogPartnerId && activeId !== catalogPartnerId);
    const shouldBootstrap = (!catalogStarted || partnerChanged) && typeof catalogStarter === "function";
    if (shouldBootstrap) {
      catalogStarted = true;
      catalogPartnerId = activeId;
      catalogStarter();
    }
  }

  function syncClientName() {
    const title = document.querySelector(".force-top-nav__title");
    const nameEl = $("fpt-client-name");
    if (title && nameEl && title.textContent?.trim()) {
      nameEl.textContent = visitMeta.clientName || title.textContent.trim();
    } else if (nameEl) {
      nameEl.textContent = visitMeta.clientName || "Dylan's Place";
    }
  }

  function buildChrome() {
    const phoneEl = phone();
    if (!phoneEl || chromeEl) return;

    chromeEl = document.createElement("div");
    chromeEl.id = "force-visit-chrome";
    chromeEl.innerHTML = `
      <div class="fpt-status" aria-hidden="true">
        <span>9:41</span>
        <span class="fpt-status__icons">▮▮▮ WiFi 🔋76</span>
      </div>
      <div class="fpt-visit-head">
        <button type="button" class="fpt-visit-head__back" id="fpt-visit-back" aria-label="${t("detailBack")}">
          <img src="${asset("icon-back.svg")}" alt="" />
        </button>
        <div class="fpt-visit-head__client">
          <p class="fpt-visit-head__name" id="fpt-client-name">${visitMeta.clientName}</p>
          <div class="fpt-visit-head__meta">
            <span class="fpt-visit-head__timer">${visitMeta.timer}</span>
            <span class="fpt-visit-head__id">ID ${visitMeta.visitId}</span>
          </div>
        </div>
        <div class="fpt-visit-head__truck" aria-hidden="true">
          <img src="${asset("icon-truck.svg")}" alt="" />
        </div>
      </div>
      <label class="fpt-visit-search" id="fpt-search-wrap" hidden>
        <span class="visually-hidden">${t("searchProducts")}</span>
        <input type="search" placeholder="${t("searchProducts")}" disabled />
        <span class="fpt-visit-search__btn" aria-hidden="true">⌕</span>
      </label>`;

    const topNav = $("force-top-nav");
    phoneEl.insertBefore(chromeEl, topNav || $("phone-toolbar") || scrollEl());

    $("fpt-visit-back")?.addEventListener("click", () => {
      const view = phone()?.dataset.forceView || "tasks";
      if (view === "task-detail" || view === "catalog") openTasksHome();
    });

    syncClientName();
  }

  function buildNavbar() {
    const phoneEl = phone();
    if (!phoneEl || navbarEl) return;

    navbarEl = document.createElement("footer");
    navbarEl.id = "force-visit-navbar";
    navbarEl.innerHTML = `
      <div class="fpt-navbar__summary">
        <span>${t("progressPrefix")} <strong>${visitMeta.progressTasks} ${t("progressTasksSuffix")}</strong></span>
        <span class="fpt-navbar__coins">${visitMeta.coinsEarned}</span>
      </div>
      <div class="fpt-navbar__actions">
        <button type="button" class="fpt-btn fpt-btn--start" id="force-start-order">
          <span class="fpt-btn__badge"><img src="${asset("icon-cart.svg")}" alt="" /></span>
          ${t("startOrder")}
        </button>
        <button type="button" class="fpt-btn fpt-btn--finish" id="force-finish-visit">
          ${t("finishVisit")}
          <span class="fpt-btn__badge"><img src="${asset("icon-flag.svg")}" alt="" /></span>
        </button>
      </div>
      <nav class="fpt-bottom-nav" aria-label="${t("navMain")}">
        <div class="fpt-bottom-nav__item"><img src="${asset("nav-home.svg")}" alt="" /><span>${t("navHome")}</span></div>
        <div class="fpt-bottom-nav__item fpt-bottom-nav__item--active"><img src="${asset("nav-clients.svg")}" alt="" /><span>${t("navClients")}</span></div>
        <div class="fpt-bottom-nav__item"><img src="${asset("nav-orders.svg")}" alt="" /><span>${t("navOrders")}</span></div>
        <div class="fpt-bottom-nav__item"><img src="${asset("nav-performance.svg")}" alt="" /><span>${t("navPerformance")}</span></div>
        <div class="fpt-bottom-nav__item"><img src="${asset("nav-menu.svg")}" alt="" /><span>${t("navMenu")}</span></div>
      </nav>`;

    phoneEl.appendChild(navbarEl);
    $("force-start-order")?.addEventListener("click", () => openCatalog());
  }

  function wireCatalogBack() {
    const back = document.querySelector(".force-top-nav__back");
    if (!back || back.dataset.fptWired) return;
    back.dataset.fptWired = "1";
    back.addEventListener("click", (e) => {
      if (phone()?.dataset.forceView === "catalog") {
        e.preventDefault();
        openTasksHome();
      }
    });
  }

  function registerCatalogStarter(fn) {
    catalogStarter = fn;
  }

  function registerDetailProductResolver(fn) {
    detailProductResolver = fn;
  }

  function onPreviewLocaleChange() {
    reloadTasksFromData();
    refreshLocalizedChrome();
    const view = phone()?.dataset.forceView || "tasks";
    if (view === "tasks") {
      renderTaskList();
    } else if (view === "task-detail" && activeTaskId) {
      const task = tasks.find((x) => x.id === activeTaskId);
      if (task) openTaskDetail(task);
    }
    if (typeof VariantShellPlpI18n !== "undefined") {
      VariantShellPlpI18n.applyPlpChromeLabels();
    } else if (typeof DonizetePlpI18n !== "undefined") {
      DonizetePlpI18n.applyTopNavChrome();
      DonizetePlpI18n.applyPlpChromeLabels();
    } else if (typeof VilanovaPlpI18n !== "undefined") {
      VilanovaPlpI18n.applyTopNavChrome();
      VilanovaPlpI18n.applyPlpChromeLabels();
    }
    if (typeof ForcePartnerChrome !== "undefined") ForcePartnerChrome.applyTopNavBack();
  }

  function init() {
    const data = resolvePedData();
    tasks = data.tasks || [];
    visitMeta = { ...data.visit };
    buildChrome();
    buildNavbar();
    wireCatalogBack();
    setView("tasks");
    renderTaskList();

    window.addEventListener("preview-locale-change", onPreviewLocaleChange);
    document.addEventListener("product-card-lang-change", onPreviewLocaleChange);
    window.addEventListener("preview-card-layout-change", () => {
      onPreviewLocaleChange();
    });
    window.addEventListener("preview-card-fields-change", () => {
      onPreviewLocaleChange();
    });
  }

  return {
    init,
    registerCatalogStarter,
    registerDetailProductResolver,
    openTasksHome,
    openCatalog,
    openTaskDetail,
    setTasksBundle,
    resetCatalogSession,
    applyTasksFromGlobal,
    reloadTasksFromGlobal,
    refreshLocalizedChrome,
    onPreviewLocaleChange,
  };
})();