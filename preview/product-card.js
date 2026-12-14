const SCENARIOS = {
  standard: {
    statusKey: "scenarioStandard",
    cards: [
      {
        name: "Product name product name product name product name product name",
        sku: "...1234567890",
        ean: "123456789012345",
        seller: "<SellerName>",
        containerDescription: "12 × 1 l bottle",
        attrs: [
          { label: "Pack", value: "1×12 Unités" },
          { label: "Container", value: "Bottle 200 ml" },
          { label: "ABV", value: "5.0" },
        ],
        discount: true,
        limits: "promo",
        total: "R$ 9,59",
        unit: "R$ 8,63/unit",
        last: "3 purchased 3 days ago",
        stock: "48 units",
        qty: 0,
      },
    ],
  },
  variant: {
    statusKey: "scenarioVariant",
    cards: [
      {
        name: "ADOCANTE LIQ ZERO CAL 100ML",
        sku: "588",
        ean: "7896094910904",
        seller: "HYPERA",
        containerDescription: "100 ml bottle",
        imageUrl:
          "https://serv.okajimadistribuidora.com.br/imagens-bees/588.JPG",
        variants: ["100 ml", "200 ml", "65 ml eritritol", "1×12 units"],
        selectedVariant: 0,
        attrs: [
          { label: "Product Type", value: "Sweetener" },
          { label: "Product Volume", value: "100 ml" },
          { label: "Fragrance", value: "Zero Cal" },
        ],
        discount: true,
        limits: "promo",
        total: "R$ 12,90",
        unit: "R$ 12,90/unit",
        last: "5 purchased 8 days ago",
        stock: "120 units",
        qty: 1,
      },
    ],
  },
  promo: {
    statusKey: "scenarioPromo",
    cards: [
      {
        name: "ABS SL ADAPT SUAVE ABAS L8P7  PROMO",
        sku: "36043",
        ean: "7891010973483",
        seller: "J&J",
        containerDescription: "8×7 units pack",
        imageUrl:
          "https://serv.okajimadistribuidora.com.br/imagens-bees/36043.JPG",
        attrs: [
          { label: "Product Type", value: "Absorbent" },
          { label: "Product Volume", value: "8×7 units" },
          { label: "Fragrance", value: "Suave" },
        ],
        tags: [
          "Task",
          "Points offer",
          "discount",
          "Returnable",
        ],
        dealCue: false,
        total: "R$ 18,40",
        unit: "R$ 2,30/unit",
        last: "12 purchased 2 days ago",
        stock: "36 units",
        qty: 2,
      },
    ],
  },
};

const tpl = document.getElementById("tpl-product-card");
const scroll = document.getElementById("phone-scroll");
const wasmAside = document.getElementById("wasm-aside");
const phoneStatus = document.getElementById("phone-status");
const phoneToolbar = document.getElementById("phone-toolbar");
const productSearch = document.getElementById("product-search");
const toolbarMeta = document.getElementById("toolbar-meta");
const tabButtons = document.querySelectorAll(".tabs__btn");

const PORTFOLIO_CATALOGS = ForcePartnerRegistry.PORTFOLIO_CATALOGS;

/** @type {Record<string, Array<Record<string, string>>|null>} */
const portfolioCatalogs = {};
/** Bump when showcase card payloads (e.g. SKU/EAN) change — invalidates in-memory cache. */
const PORTFOLIO_SHOWCASE_VERSION = 5;
/** @type {Record<string, { version: number, groups: Array<object> }>} */
const portfolioShowcaseCache = {};
/** @type {{ tabId: string, query: string, cardCount: number, total: number } | null} */
let lastPortfolioMeta = null;
let activeTab = "okajima";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function parseCsv(text) {
  const body = text.replace(/^\uFEFF/, "").trim();
  const lines = body.split(/\r?\n/).filter(Boolean);
  if (!lines.length) return [];
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cells = parseCsvLine(line);
    /** @type {Record<string, string>} */
    const row = {};
    headers.forEach((h, i) => {
      row[h.trim()] = (cells[i] ?? "").trim();
    });
    return row;
  });
}

function resolveRowIdentifiers(row) {
  return ProductCardIdentifiers.resolveForCard(row);
}

function extractPack(name) {
  const patterns = [
    /\bL\d+P\d+\b/i,
    /\bC\/\d+\b/i,
    /\b\d+\s*ML\b/i,
    /\b\d+G\b/i,
    /\b\d+X[\d,]+G\b/i,
  ];
  for (const re of patterns) {
    const m = name.match(re);
    if (m) return m[0];
  }
  return "";
}

function mockPrices(ean) {
  const seed = parseInt(ean.slice(-5), 10) || 1234;
  const total = ((seed % 4200) / 100 + 3.49).toFixed(2).replace(".", ",");
  const unit = ((seed % 4200) / 100 / 8 + 0.49).toFixed(2).replace(".", ",");
  return { total: `R$ ${total}`, unit: `R$ ${unit}/unit` };
}

function mockStock(ean) {
  return ProductCardI18n.formatMockStock(ean);
}

function rowToCard(row, extras = {}) {
  let attrs;
  if (extras.attributeProfile === "catalog-class") {
    attrs = ProductCardAttributes.buildCatalogClassAttributes(row, extras.catalogPartner || "okajima");
  } else if (extras.attributeProfile === "variant-level") {
    attrs = ProductCardAttributes.buildVariantLevelAttributes(row);
  } else {
    attrs = ProductCardAttributes.buildDynamicAttributes(row);
  }

  const prices = mockPrices(row.ean);
  const unit = ProductCardI18n.formatMockUnitPrice(row.ean);
  const codes = resolveRowIdentifiers(row);
  return {
    name: extras.productDisplayName ?? row.nome,
    sku: codes.sku,
    ean: codes.ean,
    seller: row.fornecedor || extras.defaultSeller || "Okajima",
    imageUrl: row.imagem_url,
    attrs: attrs.slice(0, 3),
    discount:
      extras.discount !== undefined
        ? extras.discount
        : extras.promo
          ? true
          : null,
    limits:
      extras.limits !== undefined
        ? extras.limits
        : extras.promo
          ? "promo"
          : null,
    tags: extras.tags,
    dealCue: extras.dealCue,
    total: prices.total,
    unit,
    last: extras.lastPurchase ?? "",
    stock: mockStock(row.ean),
    qty: extras.qty ?? 0,
    variants: extras.variants,
    selectedVariant: extras.selectedVariant,
  };
}

function portfolioRowReady(row, cfg) {
  return ForcePartnerRegistry.portfolioRowReady(row, cfg);
}

function groupToCardPayload(group, listIndex, cfg) {
  const displayName = group.productTitle || group.primary.nome;

  function makeCard(siblingRow, siblingIndex) {
    const hasTask = ProductCardIcons.hasMockTaskTag(siblingRow.ean);
    const promo = listIndex % 5 === 0;
    const tags = [];
    if (hasTask) tags.push("Task");
    let discount;
    let limits;
    let dealCue;
    if (promo) {
      if (tags.length) {
        tags.push("discount");
        dealCue = false;
      } else {
        discount = true;
        limits = "promo";
      }
    }
    const base = rowToCard(siblingRow, {
      defaultSeller: cfg.defaultSeller,
      attributeProfile: cfg.attributeProfile,
      catalogPartner: cfg.catalogPartner,
      productDisplayName: displayName,
      lastPurchase:
        listIndex % 3 === 0
          ? ProductCardI18n.formatLastPurchaseFromParts((listIndex % 5) + 1, (listIndex % 9) + 1)
          : "",
      tags: tags.length ? tags : undefined,
      discount,
      limits,
      dealCue,
      promo,
      variants: group.variantLabels,
      selectedVariant: siblingIndex,
    });
    const card = {
      ...base,
      name: displayName,
      variants: group.variantLabels,
      selectedVariant: siblingIndex,
    };
    if (group.variantLabels?.length) {
      card.onVariantSelect = (i) => {
        const sibling = group.siblings[i];
        if (!sibling) return null;
        return makeCard(sibling, i);
      };
    }
    return card;
  }

  return makeCard(group.primary, 0);
}

async function loadPortfolioCatalog(tabId) {
  if (portfolioCatalogs[tabId]) return portfolioCatalogs[tabId];
  const cfg = PORTFOLIO_CATALOGS[tabId];
  const res = await fetch(cfg.csvPath);
  if (!res.ok) throw new Error(`CSV not found (${res.status})`);
  const text = await res.text();
  const rowFilter = ForcePartnerRegistry.resolveCatalogRowFilter(cfg);
  portfolioCatalogs[tabId] = parseCsv(text).filter(rowFilter);
  return portfolioCatalogs[tabId];
}

function filterPortfolioCatalog(catalog, tabId, query) {
  if (!catalog) return [];
  const cfg = PORTFOLIO_CATALOGS[tabId];
  const rowReady = (row) => portfolioRowReady(row, cfg);
  const q = query.trim().toLowerCase();
  if (typeof ProductCard3tpm === "undefined") {
    return [];
  }
  if (!q) {
    const cached = portfolioShowcaseCache[tabId];
    if (cached?.version === PORTFOLIO_SHOWCASE_VERSION) return cached.groups;
    let groups = ProductCard3tpm.pickShowcaseGroups(catalog, 16, rowReady);
    groups = ProductCard3tpm.ensureShowcaseGroupsHaveTasks(
      groups,
      catalog,
      2,
      rowReady,
    );
    portfolioShowcaseCache[tabId] = { version: PORTFOLIO_SHOWCASE_VERSION, groups };
    return groups;
  }
  return ProductCard3tpm.searchGroups(catalog, q, 30);
}

function setProductImage(container, url, name) {
  if (typeof ProductCardImageLightbox !== "undefined") {
    ProductCardImageLightbox.bindInteractiveImage(container, url, name);
    return;
  }
  container.replaceChildren();
  if (!url) {
    container.innerHTML = ProductCardIcons.packagePlaceholderMarkup();
    return;
  }
  const img = document.createElement("img");
  img.className = "product-card__photo";
  img.src = url;
  img.alt = name;
  img.loading = "lazy";
  img.referrerPolicy = "no-referrer";
  img.addEventListener("error", () => {
    container.innerHTML = ProductCardIcons.packagePlaceholderMarkup();
  });
  container.append(img);
}

function renderAttrs(container, attrs) {
  const visible = ProductCardAttributes.filterVisibleAttrs(attrs);
  container.replaceChildren();
  if (!visible.length) {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  visible.forEach((a) => {
    const cell = el("div", "attr-cell");
    cell.append(el("p", "attr-cell__label", a.label));
    cell.append(el("p", "attr-cell__value", a.value));
    container.append(cell);
  });
}

function bindQuantifier(root, initial) {
  let qty = initial ?? 0;
  const valueEl = root.querySelector(".quantifier__value");
  const minusBtn = root.querySelector('[data-action="minus"]');
  const plusBtn = root.querySelector('[data-action="plus"]');
  const set = (n) => {
    qty = Math.max(0, n);
    valueEl.textContent = String(qty);
    ProductCardIcons.applyQuantifierIcons(minusBtn, plusBtn, qty);
    minusBtn.setAttribute(
      "aria-label",
      qty <= 1 ? ProductCardI18n.t("remove") : ProductCardI18n.t("decrease"),
    );
  };
  set(qty);
  minusBtn.addEventListener("click", () => set(qty - 1));
  plusBtn.addEventListener("click", () => set(qty + 1));
}

function refreshQuantifierAria(node) {
  const minusBtn = node.querySelector('[data-action="minus"]');
  if (!minusBtn) return;
  const qty = parseInt(node.querySelector(".quantifier__value")?.textContent || "0", 10) || 0;
  minusBtn.setAttribute(
    "aria-label",
    qty <= 1 ? ProductCardI18n.t("remove") : ProductCardI18n.t("decrease"),
  );
  const plusBtn = node.querySelector('[data-action="plus"]');
  if (plusBtn) {
    plusBtn.setAttribute("aria-label", ProductCardI18n.t("increase"));
  }
}

function updateCardContent(node, data) {
  node.__previewCardData = data;
  const card = ProductCardI18n.localizeCard(data);
  ProductCardI18n.applyCardChrome(node);
  node.querySelector(".product-card__name").textContent = card.name;
  const locale = typeof ProductCardI18n !== "undefined" ? ProductCardI18n.getLang() : "en";
  node.querySelector(".product-card__codes").innerHTML = ProductCardIdentifiers.formatCodesLine(
    card.ean,
    card.sku,
    locale,
  );
  node.querySelector(".seller-name").textContent = card.seller;
  setProductImage(node.querySelector(".product-card__image"), card.imageUrl, card.name);
  if (typeof ProductCardLayout !== "undefined") {
    ProductCardLayout.applyCardLayoutSections(node, card);
  }
  const compactLayout =
    typeof ProductCardLayout !== "undefined" && ProductCardLayout.isCompact();
  if (!compactLayout) {
    renderAttrs(node.querySelector(".product-card__attrs"), card.attrs);
  }
  ProductCardDeals.renderDeals(node.querySelector(".product-card__deals"), card);
  ProductCardDeals.renderTaskImageBadge(node);
  node.querySelector(".price-total").textContent = card.total;
  node.querySelector(".price-unit").textContent = card.unit;
  const last = node.querySelector(".last-purchase");
  if (card.last) {
    last.textContent = card.last;
    last.hidden = false;
  } else {
    last.hidden = true;
  }
  node.querySelector(".stock-value").textContent = card.stock;
  if (typeof ProductCardCompactConfig !== "undefined") {
    ProductCardCompactConfig.applyToCardNode(node, card);
  }
}

function renderVariantSelector(variantsEl, variants, selectedIndex, onSelect) {
  ProductCardVariantSelect.render(variantsEl, variants, selectedIndex, onSelect);
}

function buildCard(data) {
  const card = ProductCardI18n.localizeCard(data);
  const node = tpl.content.firstElementChild.cloneNode(true);
  ProductCardI18n.applyCardChrome(node);
  updateCardContent(node, card);
  const variantsEl = node.querySelector(".product-card__variants");
  const bindVariants = (payload) => {
    const onSelect = (i) => {
      if (typeof payload.onVariantSelect === "function") {
        const next = payload.onVariantSelect(i);
        if (!next) return;
        updateCardContent(node, next);
        bindVariants(next);
        return;
      }
      if (payload.variants?.length) {
        bindVariants({ ...payload, selectedVariant: i });
      }
    };
    renderVariantSelector(
      variantsEl,
      payload.variants,
      payload.selectedVariant,
      payload.variants?.length >= 2 ? onSelect : undefined,
    );
  };
  const compactLayout =
    typeof ProductCardLayout !== "undefined" && ProductCardLayout.isCompact();
  if (!compactLayout) {
    bindVariants(card);
  } else {
    variantsEl.hidden = true;
    variantsEl.replaceChildren();
  }
  bindQuantifier(node.querySelector(".quantifier"), card.qty);
  if (typeof ProductCardCompactConfig !== "undefined") {
    ProductCardCompactConfig.applyToCardNode(node, card);
  }
  return node;
}

function renderCards(cards) {
  scroll.replaceChildren();
  cards.forEach((c) => scroll.append(buildCard(c)));
}

async function renderPortfolio(tabId, query = "") {
  const cfg = PORTFOLIO_CATALOGS[tabId];
  phoneToolbar.hidden = false;
  phoneStatus.textContent = ProductCardI18n.t(cfg.statusKey);
  scroll.hidden = false;
  wasmAside.hidden = true;

  try {
    const catalog = await loadPortfolioCatalog(tabId);
    const groups = filterPortfolioCatalog(catalog, tabId, query);
    const cards = groups.map((group, i) => groupToCardPayload(group, i, cfg));

    scroll.replaceChildren();
    if (cfg.forceFlowHref && cfg.forceFlowLinkKey) {
      const forceP = el("p", "list-disclaimer list-disclaimer--link");
      const forceA = document.createElement("a");
      forceA.href = cfg.forceFlowHref;
      forceA.textContent = ProductCardI18n.t(cfg.forceFlowLinkKey);
      forceP.append(forceA);
      scroll.append(forceP);
    }
    scroll.append(el("p", "list-disclaimer", ProductCardI18n.t(cfg.disclaimerKey)));
    cards.forEach((c) => scroll.append(buildCard(c)));

    const total = catalog.length;
    const showcaseFn = ProductCardI18n.t(cfg.toolbarShowcaseKey);
    const q = query.trim();
    toolbarMeta.textContent = q
      ? ProductCardI18n.t("toolbarShowing")(cards.length, total)
      : showcaseFn(cards.length, total);
    lastPortfolioMeta = { tabId, query: q, cardCount: cards.length, total };
  } catch (err) {
    scroll.replaceChildren(el("p", "list-disclaimer", ProductCardI18n.t("csvError")(err.message)));
    toolbarMeta.textContent = "";
    lastPortfolioMeta = null;
  }
}

function relocalizeVisiblePreview() {
  if (activeTab === "wasm") {
    phoneStatus.textContent = ProductCardI18n.t("wasmStatus");
    return;
  }

  const cfg = PORTFOLIO_CATALOGS[activeTab];
  if (cfg) {
    phoneStatus.textContent = ProductCardI18n.t(cfg.statusKey);
    const disclaimer = scroll.querySelector(".list-disclaimer");
    if (disclaimer) disclaimer.textContent = ProductCardI18n.t(cfg.disclaimerKey);
    scroll.querySelectorAll(".product-card").forEach((node) => {
      if (node.__previewCardData) {
        updateCardContent(node, node.__previewCardData);
        refreshQuantifierAria(node);
      }
    });
    if (lastPortfolioMeta?.tabId === activeTab) {
      const { cardCount, total, query } = lastPortfolioMeta;
      const showcaseFn = ProductCardI18n.t(cfg.toolbarShowcaseKey);
      toolbarMeta.textContent = query
        ? ProductCardI18n.t("toolbarShowing")(cardCount, total)
        : showcaseFn(cardCount, total);
    }
    return;
  }

  const scenario = SCENARIOS[activeTab];
  if (!scenario) return;
  phoneStatus.textContent = scenario?.statusKey
    ? ProductCardI18n.t(scenario.statusKey)
    : scenario?.status ?? "Preview";
  scroll.querySelectorAll(".product-card").forEach((node) => {
    if (node.__previewCardData) {
      updateCardContent(node, node.__previewCardData);
      refreshQuantifierAria(node);
    }
  });
}

function renderTab(tabId, { clearSearch = true } = {}) {
  activeTab = tabId;
  if (tabId === "wasm") {
    scroll.innerHTML = "";
    scroll.hidden = true;
    phoneToolbar.hidden = true;
    wasmAside.hidden = false;
    phoneStatus.textContent = ProductCardI18n.t("wasmStatus");
    return;
  }

  wasmAside.hidden = true;
  scroll.hidden = false;

  if (PORTFOLIO_CATALOGS[tabId]) {
    if (clearSearch) productSearch.value = "";
    renderPortfolio(tabId, clearSearch ? "" : productSearch.value.trim());
    return;
  }

  phoneToolbar.hidden = true;
  if (clearSearch) productSearch.value = "";

  const scenario = SCENARIOS[tabId];
  phoneStatus.textContent = scenario?.statusKey
    ? ProductCardI18n.t(scenario.statusKey)
    : scenario?.status ?? "Preview";
  renderCards(scenario.cards);
}

function activateTabButton(tabId) {
  tabButtons.forEach((b) => {
    const active = b.dataset.tab === tabId;
    b.classList.toggle("tabs__btn--active", active);
    b.setAttribute("aria-selected", active ? "true" : "false");
  });
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activateTabButton(btn.dataset.tab);
    renderTab(btn.dataset.tab);
  });
});

let searchTimer;
productSearch.addEventListener("input", () => {
  if (!PORTFOLIO_CATALOGS[activeTab]) return;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => renderPortfolio(activeTab, productSearch.value), 200);
});

ProductCardI18n.initLangSwitch("index");
window.addEventListener("preview-locale-change", () => relocalizeVisiblePreview());

const initialTab = ForcePartnerRegistry.getPartnerFromQuery() || "okajima";
activateTabButton(initialTab);
renderTab(initialTab);
