/** Shared product card preview utilities (Okajima + Compra Agora pages). */
const ProductCardPreview = (() => {
  const SKU_MIN_VISIBLE = 10;

  /** @type {(() => void)|null} */
  let catalogListDispose = null;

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
      const row = {};
      headers.forEach((h, i) => {
        row[h.trim()] = (cells[i] ?? "").trim();
      });
      return row;
    });
  }

  const formatSkuDisplay = ProductCardIdentifiers.formatSkuDisplay;
  const deriveSkuFull = ProductCardIdentifiers.deriveSkuFull;
  const deriveEanDisplay = ProductCardIdentifiers.deriveEanDisplay;
  const isGtin13 = ProductCardIdentifiers.isGtin13;

  function resolveForCard(row) {
    return ProductCardIdentifiers.resolveForCard(row);
  }

  function extractPack(name) {
    const patterns = [
      /\b\d+\s*unidades?\b/i,
      /\bL\d+P\d+\b/i,
      /\bC\/\d+\b/i,
      /\b\d+\s*ml\b/i,
      /\b\d+\s*g\b/i,
      /\b\d+x[\d,]+g\b/i,
    ];
    for (const re of patterns) {
      const m = name.match(re);
      if (m) return m[0];
    }
    return "";
  }

  function mockPrices(ean) {
    const seed = parseInt(String(ean).slice(-5), 10) || 1234;
    const total = ((seed % 4200) / 100 + 3.49).toFixed(2).replace(".", ",");
    const unit = ((seed % 4200) / 100 / 8 + 0.49).toFixed(2).replace(".", ",");
    return { total: `R$ ${total}`, unit: `R$ ${unit}/unit` };
  }

  function mockStock(ean) {
    if (typeof ProductCardI18n !== "undefined") {
      return ProductCardI18n.formatMockStock(ean);
    }
    const n = (parseInt(String(ean).slice(-3), 10) || 10) % 90;
    return `${Math.max(12, n + 10)} units`;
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
    ProductCardIdentifiers.applyProductImageFetchPolicy(img, url);
    img.addEventListener("error", () => {
      container.innerHTML = ProductCardIcons.packagePlaceholderMarkup();
    });
    container.append(img);
  }

  function renderAttrs(container, attrs) {
    const visible =
      typeof ProductCardAttributes !== "undefined"
        ? ProductCardAttributes.filterVisibleAttrs(attrs)
        : (attrs ?? []).filter((a) => a?.value);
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
      const i18n = typeof ProductCardI18n !== "undefined" ? ProductCardI18n : null;
    minusBtn.setAttribute(
      "aria-label",
      qty <= 1 ? (i18n ? i18n.t("remove") : "Remove") : i18n ? i18n.t("decrease") : "Decrease",
    );
    };
    root.__setQuantity = (next) => set(Math.max(0, Number(next) || 0));
    root.__getQuantity = () => qty;
    set(qty);
    minusBtn.addEventListener("click", () => set(qty - 1));
    plusBtn.addEventListener("click", () => set(qty + 1));
  }

  function renderVariantSelector(variantsEl, variants, selectedIndex, onSelect) {
    if (typeof ProductCardVariantSelect !== "undefined") {
      ProductCardVariantSelect.render(variantsEl, variants, selectedIndex, onSelect);
      return;
    }
    if (!variants?.length) {
      variantsEl.hidden = true;
      variantsEl.replaceChildren();
      return;
    }
    variantsEl.hidden = false;
    variants.forEach((label, i) => {
      const pill = el("button", "variant-pill");
      pill.type = "button";
      pill.textContent = label;
      pill.addEventListener("click", () => {
        if (typeof onSelect === "function") onSelect(i);
      });
      variantsEl.append(pill);
    });
  }

  function updateCardContent(node, card) {
    const localized =
      typeof ProductCardI18n !== "undefined" ? ProductCardI18n.localizeCard(card) : card;
    if (typeof ProductCardI18n !== "undefined") ProductCardI18n.applyCardChrome(node);
    node.querySelector(".product-card__name").textContent = localized.name;
    const locale = typeof ProductCardI18n !== "undefined" ? ProductCardI18n.getLang() : "en";
    node.querySelector(".product-card__codes").innerHTML = ProductCardIdentifiers.formatCodesLine(
      localized.ean,
      localized.sku,
      locale,
    );
    node.querySelector(".seller-name").textContent = localized.seller;
    setProductImage(
      node.querySelector(".product-card__image"),
      localized.imageUrl,
      localized.name,
    );
    if (typeof ProductCardLayout !== "undefined") {
      ProductCardLayout.applyCardLayoutSections(node, localized);
    }
    const compactLayout =
      typeof ProductCardLayout !== "undefined" && ProductCardLayout.isCompact();
    if (!compactLayout) {
      renderAttrs(node.querySelector(".product-card__attrs"), localized.attrs);
    }
    ProductCardDeals.renderDeals(node.querySelector(".product-card__deals"), localized);
    ProductCardDeals.renderTaskImageBadge(node);
    node.querySelector(".price-total").textContent = localized.total;
    node.querySelector(".price-unit").textContent = localized.unit;
    const last = node.querySelector(".last-purchase");
    if (localized.last) {
      last.textContent = localized.last;
      last.hidden = false;
    } else {
      last.hidden = true;
    }
    node.querySelector(".stock-value").textContent = localized.stock;
    if (typeof ProductCardCompactConfig !== "undefined") {
      ProductCardCompactConfig.applyToCardNode(node, localized);
    }
  }

  function buildCard(tpl, data) {
  const card =
    typeof ProductCardI18n !== "undefined" ? ProductCardI18n.localizeCard(data) : data;
    const node = tpl.content.firstElementChild.cloneNode(true);
    if (typeof ProductCardI18n !== "undefined") ProductCardI18n.applyCardChrome(node);
    node.querySelector(".product-card__name").textContent = card.name;
    const locale = typeof ProductCardI18n !== "undefined" ? ProductCardI18n.getLang() : "en";
    node.querySelector(".product-card__codes").innerHTML = ProductCardIdentifiers.formatCodesLine(
      card.ean,
      card.sku,
      locale,
    );
    node.querySelector(".seller-name").textContent = card.seller;

    setProductImage(node.querySelector(".product-card__image"), card.imageUrl, card.name);

    const variantsEl = node.querySelector(".product-card__variants");
    const bindVariantSelect = (payload) => {
      const onSelect = (i) => {
        if (typeof payload.onVariantSelect === "function") {
          const next = payload.onVariantSelect(i);
          if (!next) return;
          updateCardContent(node, next);
          bindVariantSelect(next);
          return;
        }
        if (payload.variants?.length) {
          bindVariantSelect({ ...payload, selectedVariant: i });
        }
      };
      renderVariantSelector(
        variantsEl,
        payload.variants,
        payload.selectedVariant,
        payload.variants?.length >= 2 ? onSelect : undefined,
      );
    };
    if (!(typeof ProductCardLayout !== "undefined" && ProductCardLayout.isCompact())) {
      bindVariantSelect(card);
    } else {
      variantsEl.hidden = true;
      variantsEl.replaceChildren();
    }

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
    bindQuantifier(node.querySelector(".quantifier"), card.qty);
    if (typeof ProductCardCompactConfig !== "undefined") {
      ProductCardCompactConfig.applyToCardNode(node, card);
    }
    return node;
  }

  function pickShowcaseByPrefix(products, limit, hasImage = (r) => Boolean(r.imagem_url)) {
    const picked = [];
    const seen = new Set();
    for (const row of products) {
      if (!hasImage(row)) continue;
      const prefix = (row.nome || "").split(" ").slice(0, 2).join(" ").toLowerCase();
      if (seen.has(prefix)) continue;
      seen.add(prefix);
      picked.push(row);
      if (picked.length >= limit) break;
    }
    for (const row of products) {
      if (picked.length >= limit) break;
      if (picked.includes(row)) continue;
      if (!hasImage(row)) continue;
      picked.push(row);
    }
    return picked;
  }

  async function loadCatalog(csvPath) {
    const res = await fetch(csvPath);
    if (!res.ok) throw new Error(`CSV not found (${res.status})`);
    const text = await res.text();
    return parseCsv(text);
  }

  function disposeCatalogList() {
    if (typeof catalogListDispose === "function") {
      catalogListDispose();
      catalogListDispose = null;
    }
  }

  let catalogListGeneration = 0;

  function catalogListMount() {
    return (
      document.getElementById("catalog-list-root") ||
      document.getElementById("phone-scroll-main") ||
      document.getElementById("phone-scroll")
    );
  }

  function catalogScrollViewport() {
    return document.getElementById("phone-scroll") || catalogListMount();
  }

  function initCatalogList(config) {
    disposeCatalogList();
    catalogListGeneration += 1;
    const listGeneration = catalogListGeneration;
    const tpl = document.getElementById("tpl-product-card");
    const scrollViewport = catalogScrollViewport();
    const listMount = catalogListMount();
    const phoneStatus = document.getElementById("phone-status");
    const phoneToolbar = document.getElementById("phone-toolbar");
    const productSearch = document.getElementById("product-search");
    const toolbarMeta = document.getElementById("toolbar-meta");

    if (!listMount || !tpl) {
      console.error("initCatalogList: missing list mount or #tpl-product-card");
      return;
    }

    /** @type {Array<Record<string, string>>|null} */
    let catalog = Array.isArray(config.preloadedCatalog) ? config.preloadedCatalog : null;

    if (phoneToolbar) phoneToolbar.hidden = false;
    const plpScrollHead = document.getElementById("phone-plp-scroll-head");
    if (plpScrollHead) plpScrollHead.hidden = false;
    const statusKey = config.statusKey ?? null;

    function phoneStatusLabel() {
      if (statusKey && typeof ProductCardI18n !== "undefined") return ProductCardI18n.t(statusKey);
      return config.statusLabel ?? "";
    }

    const pageSize = Math.max(1, config.pageSize ?? 10);
    const usePagination = config.pagination === true && typeof CatalogPagination !== "undefined";
    let catalogPage = 1;

    async function renderList(query = "", options = {}) {
      if (options.resetPage !== false) catalogPage = 1;
      if (phoneStatus) phoneStatus.textContent = phoneStatusLabel();
      try {
        if (!catalog) {
          catalog = await loadCatalog(config.csvPath);
          const seedFilter = config.catalogRowFilter ?? config.rowFilter ?? (() => true);
          catalog = catalog.filter(seedFilter);
        }
        const q = query.trim().toLowerCase();
        const compactListLayout =
          typeof ProductCardLayout !== "undefined" && ProductCardLayout.isCompact();
        const use3tpm =
          config.use3tpm !== false &&
          typeof ProductCard3tpm !== "undefined" &&
          !compactListLayout;
        const rowReady = config.rowFilter ?? (() => true);
        const scopedCatalog = catalog.filter(rowReady);
        const listLimit =
          usePagination && !q ? Number.POSITIVE_INFINITY : config.showcaseLimit ?? 16;
        const searchMax = usePagination ? Number.POSITIVE_INFINITY : config.searchLimit ?? 30;

        /** @type {Array<Record<string, string>>} */
        let rows;
        /** @type {Map<number, import("./product-card-3tpm.js").buildGroup>} */
        const groupByListIndex = new Map();

        if (use3tpm) {
          let groups;
          if (q) {
            groups = ProductCard3tpm.searchGroups(scopedCatalog, q, searchMax);
          } else if (usePagination) {
            rows = scopedCatalog;
          } else {
            groups = ProductCard3tpm.pickShowcaseGroups(scopedCatalog, listLimit, rowReady);
            groups = ProductCard3tpm.ensureShowcaseGroupsHaveTasks(
              groups,
              scopedCatalog,
              config.minTaskInShowcase ?? 2,
              rowReady,
            );
          }
          if (groups) {
            rows = groups.map((g) => g.primary);
            groups.forEach((g, i) => groupByListIndex.set(i, g));
          }
        } else if (q) {
          rows = scopedCatalog
            .filter((row) => config.searchHaystack(row).toLowerCase().includes(q))
            .slice(0, searchMax);
        } else if (usePagination) {
          rows = scopedCatalog;
        } else {
          const picked = (config.pickShowcase ?? ((items) => pickShowcaseByPrefix(items, listLimit)))(
            scopedCatalog,
          );
          rows = ProductCardIcons.ensureShowcaseHasTasks(
            picked,
            scopedCatalog,
            config.minTaskInShowcase ?? 2,
            rowReady,
          );
        }

        const totalList = rows.length;
        let sliceStart = 0;
        if (usePagination && totalList > 0) {
          const totalPages = Math.max(1, Math.ceil(totalList / pageSize));
          catalogPage = CatalogPagination.clampPage(catalogPage, totalPages);
          sliceStart = (catalogPage - 1) * pageSize;
        }
        const sliceEnd = usePagination ? sliceStart + pageSize : totalList;
        const pageRows = rows.slice(sliceStart, sliceEnd);

        const pageCards = pageRows.map((row, i) => {
          const listIndex = sliceStart + i;
          if (use3tpm && groupByListIndex.has(listIndex)) {
            return config.rowToCard(row, listIndex, { group: groupByListIndex.get(listIndex) });
          }
          return config.rowToCard(row, listIndex);
        });

        listMount.replaceChildren();
        const disclaimer =
          config.disclaimerKey && typeof ProductCardI18n !== "undefined"
            ? ProductCardI18n.t(config.disclaimerKey)
            : config.disclaimer;
        if (disclaimer && String(disclaimer).trim()) {
          listMount.append(el("p", "list-disclaimer", disclaimer));
        }
        pageCards.forEach((c) => listMount.append(buildCard(tpl, c)));

        if (options.resetPage !== false && scrollViewport) {
          scrollViewport.scrollTop = 0;
        }

        if (usePagination && totalList > 0) {
          catalogPage = CatalogPagination.mount(listMount, {
            page: catalogPage,
            pageSize,
            totalItems: totalList,
            onPageChange: (nextPage) => {
              catalogPage = nextPage;
              renderList(query, { resetPage: false });
            },
          });
        }

        if (typeof config.onAfterRender === "function") {
          config.onAfterRender({
            cards: pageCards,
            rows,
            catalog,
            query: q,
            scroll: scrollViewport,
            listMount,
          });
        }

        const total = scopedCatalog.length;
        const i18n = typeof ProductCardI18n !== "undefined" ? ProductCardI18n : null;
        const showcaseKey = config.toolbarShowcaseKey ?? "toolbarShowcase";
        if (toolbarMeta) {
          if (usePagination && !q) {
            toolbarMeta.textContent = i18n
              ? i18n.t("toolbarCatalogPaginated")(totalList, total)
              : `${totalList} SKUs · ${total} in catalog`;
          } else {
            toolbarMeta.textContent = q
              ? i18n
                ? i18n.t("toolbarShowing")(pageCards.length, totalList || total)
                : `Showing ${pageCards.length} of ${totalList || total} SKUs`
              : i18n
                ? i18n.t(showcaseKey)(pageCards.length, total)
                : `Showcase ${pageCards.length} SKUs · ${total} in catalog · type to search`;
          }
        }
      } catch (err) {
        const errMsg =
          typeof ProductCardI18n !== "undefined"
            ? ProductCardI18n.t("csvError")(err.message)
            : `Could not load CSV: ${err.message}. Serve via http.server (not file://).`;
        listMount.replaceChildren(el("p", "list-disclaimer", errMsg));
        if (toolbarMeta) toolbarMeta.textContent = "";
      }
    }

    let searchTimer;
    const onSearch = () => {
      if (listGeneration !== catalogListGeneration) return;
      renderList(productSearch?.value ?? "");
    };
    const onSearchInput = () => {
      if (listGeneration !== catalogListGeneration) return;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(onSearch, 200);
    };
    const onLocaleChange = () => {
      if (listGeneration !== catalogListGeneration) return;
      renderList(productSearch?.value ?? "", { resetPage: false });
    };
    const onLayoutChange = () => {
      if (listGeneration !== catalogListGeneration) return;
      renderList(productSearch?.value ?? "", { resetPage: false });
    };

    if (productSearch) {
      productSearch.addEventListener("input", onSearchInput);
    }

    renderList();
    window.addEventListener("preview-locale-change", onLocaleChange);
    window.addEventListener("preview-card-layout-change", onLayoutChange);
    const onFieldsChange = () => {
      if (listGeneration !== catalogListGeneration) return;
      renderList(productSearch?.value ?? "", { resetPage: false });
    };
    window.addEventListener("preview-card-fields-change", onFieldsChange);

    catalogListDispose = () => {
      clearTimeout(searchTimer);
      productSearch?.removeEventListener("input", onSearchInput);
      window.removeEventListener("preview-locale-change", onLocaleChange);
      window.removeEventListener("preview-card-layout-change", onLayoutChange);
      window.removeEventListener("preview-card-fields-change", onFieldsChange);
    };
  }

  function with3tpmGroup(rowToCard, row, index, group, extra = {}) {
    const displayName = group.productTitle || row.nome;

    function makeCard(siblingRow, siblingIndex) {
      const base = rowToCard(siblingRow, index, {
        ...extra,
        productDisplayName: displayName,
        variants: group.variantLabels,
        selectedVariant: siblingIndex,
      });
      const merged = {
        ...base,
        name: displayName,
        variants: group.variantLabels,
        selectedVariant: siblingIndex,
        catalogRow: siblingRow,
        containerDescription:
          typeof ProductCardAttributes !== "undefined"
            ? ProductCardAttributes.buildContainerDescription(siblingRow)
            : base.containerDescription,
      };
      if (!group.variantLabels?.length) return merged;
      merged.onVariantSelect = (i) => {
        const sibling = group.siblings[i];
        if (!sibling) return null;
        return makeCard(sibling, i);
      };
      return merged;
    }

    return makeCard(row, 0);
  }

  return {
    formatSkuDisplay,
    deriveSkuFull,
    deriveEanDisplay,
    resolveForCard,
    isGtin13,
    extractPack,
    mockPrices,
    mockStock,
    pickShowcaseByPrefix,
    parseCsv,
    loadCatalog,
    disposeCatalogList,
    initCatalogList,
    with3tpmGroup,
    updateCardContent,
    renderVariantSelector,
    buildCard,
  };
})();
