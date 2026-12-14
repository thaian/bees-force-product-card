/**
 * Partner-aware catalog boot (PED flow) — configured by ForcePartnerRuntime.
 */
const VariantShellCatalog = (() => {
  let currentPartner = null;
  let catalogRows = [];
  let pedProgramSkus = null;
  let catalogSkuIndex = null;
  let catalogListConfig = null;
  let listInitialized = false;

  function rootPrefix() {
    return "../";
  }

  function rowFilterFor(partner) {
    const id = partner?.catalog?.rowFilter || "altaVariant";
    const alta = (row) => String(row.confidence || "").trim().toLowerCase() === "alta";
    const variantRow = (row) => Boolean(row.nome && row.imagem_url && (row.ean || row.codigo_produto));
    switch (id) {
      case "variantRowAlta":
        return (row) => variantRow(row) && alta(row);
      case "eanNomeImagem":
        return (row) => Boolean(row.nome && row.ean && row.imagem_url);
      default:
        return (row) => Boolean(row.nome && row.ean && row.imagem_url && alta(row));
    }
  }

  function collectPedProgramSkus() {
    const set = new Set();
    const data = typeof ForcePortfolioTasksData !== "undefined" ? ForcePortfolioTasksData : null;
    for (const task of data?.tasks || []) {
      const detail = task.detail;
      if (!detail) continue;
      for (const product of detail.products || []) {
        const sku = String(product.sku || "").trim();
        if (sku) set.add(sku);
      }
      for (const group of detail.groups || []) {
        for (const product of group.products || []) {
          const sku = String(product.sku || "").trim();
          if (sku) set.add(sku);
        }
      }
    }
    return set;
  }

  function ensurePedProgramSkus() {
    if (!pedProgramSkus) pedProgramSkus = collectPedProgramSkus();
    return pedProgramSkus;
  }

  function isPedProgramSku(row) {
    const set = ensurePedProgramSkus();
    const keys = [row.codigo_produto, row.ean].map((v) => String(v || "").trim()).filter(Boolean);
    return keys.some((key) => set.has(key));
  }

  function rowToCardInner(row, index, extra = {}) {
    const attrs =
      currentPartner?.attributeProfile === "catalog-class"
        ? ProductCardAttributes.buildCatalogClassAttributes(
            row,
            currentPartner.catalogPartner || currentPartner.id,
          )
        : ProductCardAttributes.buildVariantLevelAttributes(row);
    const prices = VariantShellPricing.estimate(row);
    const hasTask = !extra.hideTaskTag && isPedProgramSku(row);
    const hasPromo = index % 5 === 0;
    const tags = [];
    if (hasTask) tags.push("Task");
    let discount = null;
    let limits = null;
    let dealCue;
    if (hasPromo) {
      if (tags.length) {
        tags.push("discount");
        dealCue = false;
      } else {
        discount = true;
        limits = "promo";
      }
    }
    const chrome = currentPartner?.chrome || {};
    const containerDescription =
      typeof ProductCardAttributes !== "undefined"
        ? ProductCardAttributes.buildContainerDescription(row)
        : "";
    return {
      name: extra.productDisplayName ?? row.nome,
      ...ProductCardPreview.resolveForCard(row),
      seller: row.fornecedor || chrome.defaultSeller || "Partner distributor",
      imageUrl: row.imagem_url,
      catalogRow: row,
      containerDescription,
      attrs: attrs.slice(0, 3),
      tags: tags.length ? tags : undefined,
      dealCue,
      discount,
      limits,
      total: prices.total,
      unit: prices.unit,
      last:
        typeof extra.lastPurchase === "string"
          ? extra.lastPurchase
          : typeof ForcePedPurchase !== "undefined"
            ? ForcePedPurchase.lastForCatalogRow(row, index, extra, ensurePedProgramSkus())
            : index % 3 === 0
              ? ProductCardI18n.formatLastPurchaseFromParts((index % 5) + 1, (index % 9) + 1)
              : "",
      stock: ProductCardPreview.mockStock(row.ean),
      qty: 0,
    };
  }

  function rowToCard(row, index, ctx = {}) {
    if (ctx.group) return ProductCardPreview.with3tpmGroup(rowToCardInner, row, index, ctx.group, ctx);
    return rowToCardInner(row, index, ctx);
  }

  function buildListConfig(partner) {
    const chrome = partner.chrome || {};
    const baseFilter = rowFilterFor(partner);
    return {
      csvPath: `${rootPrefix()}${partner.catalog.csv}`,
      statusKey: chrome.statusKey || "variantShellStatus",
      toolbarShowcaseKey: chrome.toolbarShowcaseKey || "toolbarShowcaseVariantShell",
      pagination: true,
      pageSize: 10,
      showcaseLimit: 16,
      searchLimit: 30,
      disclaimerKey: chrome.disclaimerKey || "disclaimerVariantShell",
      rowFilter: baseFilter,
      catalogRowFilter: baseFilter,
      searchHaystack: (row) =>
        [
          row.nome,
          row.ean,
          row.codigo_produto,
          row.marca,
          row.categoria,
          row.class_leaf,
          row.class_path,
          row.fornecedor,
          row.attrs_variant_level,
        ].join(" "),
      rowToCard,
    };
  }

  function buildCatalogSkuIndex(rows) {
    const filter = rowFilterFor(currentPartner);
    const filtered = rows.filter(filter);
    const bySku = new Map();
    filtered.forEach((row, index) => {
      const keys = [row.codigo_produto, row.ean].map((v) => String(v || "").trim()).filter(Boolean);
      for (const key of keys) {
        if (key) bySku.set(key, { row, index });
      }
    });
    catalogSkuIndex = bySku;
    return bySku;
  }

  function resolveFptDetailProduct(item) {
    if (!item?.sku) return null;
    if (!catalogSkuIndex) return null;
    const hit = catalogSkuIndex.get(String(item.sku).trim());
    if (!hit) return null;
    const lastPurchase =
      typeof ForcePedPurchase !== "undefined" ? ForcePedPurchase.lastForDetailItem(item) : "";
    return rowToCard(hit.row, hit.index, { hideTaskTag: true, lastPurchase });
  }

  function loadCatalogEmbed(partner) {
    const embed = partner.catalog?.embed;
    const globalName = partner.catalog?.embedGlobal;
    if (!embed || !globalName) return Promise.resolve([]);
    if (Array.isArray(globalThis[globalName]) && globalThis[globalName].length) {
      return Promise.resolve(globalThis[globalName]);
    }
    return new Promise((resolve, reject) => {
      const src = `${rootPrefix()}${embed}`;
      const el = document.createElement("script");
      el.src = `${src}?v=${Date.now()}`;
      el.async = true;
      el.onload = () => resolve(globalThis[globalName] || []);
      el.onerror = () => reject(new Error("embed load failed"));
      document.body.appendChild(el);
    });
  }

  async function ensureCatalogIndex(partner) {
    configure(partner);
    const rows = await fetchCatalogRows(partner);
    buildCatalogSkuIndex(rows);
    return rows;
  }

  async function fetchCatalogRows(partner) {
    if (location.protocol === "file:") {
      try {
        return await loadCatalogEmbed(partner);
      } catch {
        return [];
      }
    }
    const csv = `${rootPrefix()}${partner.catalog.csv}`;
    try {
      const rows = await ProductCardPreview.loadCatalog(csv);
      return rows;
    } catch {
      try {
        return await loadCatalogEmbed(partner);
      } catch {
        return [];
      }
    }
  }

  function startCatalogUi(rows) {
    const filter = rowFilterFor(currentPartner);
    const filtered = rows.filter(filter);
    catalogRows = filtered;
    pedProgramSkus = null;
    buildCatalogSkuIndex(rows);
    catalogListConfig = buildListConfig(currentPartner);
    if (typeof ProductCardPreview.disposeCatalogList === "function") {
      ProductCardPreview.disposeCatalogList();
    }
    if (typeof VariantShellPlp.resetForPartner === "function") {
      VariantShellPlp.resetForPartner();
    }
    VariantShellPlp.initUi(filtered, {
      ...catalogListConfig,
      preloadedCatalog: filtered,
    });
    listInitialized = true;
  }

  async function bootstrapCatalog() {
    if (!currentPartner) return;
    const rows = await fetchCatalogRows(currentPartner);
    startCatalogUi(rows || []);
  }

  function configure(partner) {
    currentPartner = partner;
    pedProgramSkus = null;
    catalogSkuIndex = null;
    catalogRows = [];
    listInitialized = false;
    if (typeof ProductCardPreview.disposeCatalogList === "function") {
      ProductCardPreview.disposeCatalogList();
    }
    if (typeof VariantShellPlp.resetForPartner === "function") {
      VariantShellPlp.resetForPartner();
    }
    if (typeof VariantShellPlpI18n !== "undefined") {
      VariantShellPlpI18n.setPartnerChrome(partner?.chrome);
    }
  }

  function reset() {
    currentPartner = null;
    catalogRows = [];
    pedProgramSkus = null;
    catalogSkuIndex = null;
    listInitialized = false;
  }

  function registerWithFpt() {
    if (typeof ForcePortfolioTasks === "undefined") return;
    ForcePortfolioTasks.registerDetailProductResolver(resolveFptDetailProduct);
    ForcePortfolioTasks.registerCatalogStarter(bootstrapCatalog);
  }

  function initShell() {
    if (typeof ProductCardLayout !== "undefined") {
      ProductCardLayout.initLayoutSwitch("card-layout-switch");
    }
    if (typeof ProductCardCompactConfig !== "undefined") {
      ProductCardCompactConfig.initPanel();
    }
    ProductCardI18n.initLangSwitch("variant-shell");
    registerWithFpt();
    if (typeof ForcePartnerRuntime !== "undefined") {
      ForcePartnerRuntime.init();
    }
  }

  return {
    configure,
    reset,
    bootstrapCatalog,
    registerWithFpt,
    rowToCard,
    initShell,
    fetchCatalogRows,
    ensureCatalogIndex,
    startCatalogUi,
  };
})();

VariantShellCatalog.initShell();