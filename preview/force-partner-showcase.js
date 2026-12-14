/**
 * Showcase flow — portfolio list in phone frame (ex preview/index tabs).
 */
const ForcePartnerShowcase = (() => {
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
          imageUrl: "https://serv.okajimadistribuidora.com.br/imagens-bees/588.JPG",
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
          imageUrl: "https://serv.okajimadistribuidora.com.br/imagens-bees/36043.JPG",
          attrs: [
            { label: "Product Type", value: "Absorbent" },
            { label: "Product Volume", value: "8×7 units" },
            { label: "Fragrance", value: "Suave" },
          ],
          tags: ["Task", "Points offer", "discount", "Returnable"],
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

  let activePartner = null;
  let catalogCache = null;

  function rootPrefix() {
    return location.pathname.includes("/variant-attrs-shell/")
      ? "../"
      : "";
  }

  function resolveCsvUrl(partner) {
    const csv = partner?.catalog?.csv;
    if (!csv) return null;
    return `${rootPrefix()}${csv}`;
  }

  function rowFilter(partner) {
    const id = partner?.catalog?.rowFilter || "eanNomeImagem";
    const alta = (row) => String(row.confidence || "").trim().toLowerCase() === "alta";
    const variantRow = (row) => Boolean(row.nome && row.imagem_url && (row.ean || row.codigo_produto));
    switch (id) {
      case "altaVariant":
        return (row) => Boolean(row.nome && row.ean && row.imagem_url && alta(row));
      case "variantRowAlta":
        return (row) => variantRow(row) && alta(row);
      default:
        return (row) => Boolean(row.nome && row.ean && row.imagem_url);
    }
  }

  async function loadCatalog(partner) {
    if (catalogCache && catalogCache.id === partner.id) return catalogCache.rows;
    const url = resolveCsvUrl(partner);
    if (!url) return [];
    const rows = await ProductCardPreview.loadCatalog(url);
    const filter = rowFilter(partner);
    catalogCache = { id: partner.id, rows: rows.filter(filter) };
    return catalogCache.rows;
  }

  function mockPrices(ean) {
    const seed = parseInt(String(ean || "").slice(-5), 10) || 1234;
    const total = ((seed % 4200) / 100 + 3.49).toFixed(2).replace(".", ",");
    const unit = ((seed % 4200) / 100 / 8 + 0.49).toFixed(2).replace(".", ",");
    return { total: `R$ ${total}`, unit: `R$ ${unit}/unit` };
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
    const codes = ProductCardPreview.resolveForCard(row);
    return {
      name: extras.productDisplayName ?? row.nome,
      ...codes,
      seller: row.fornecedor || extras.defaultSeller || "Partner",
      imageUrl: row.imagem_url,
      catalogRow: row,
      containerDescription:
        typeof ProductCardAttributes !== "undefined"
          ? ProductCardAttributes.buildContainerDescription(row)
          : "",
      attrs: attrs.slice(0, 3),
      discount: extras.discount ?? (extras.promo ? true : null),
      limits: extras.limits ?? (extras.promo ? "promo" : null),
      tags: extras.tags,
      dealCue: extras.dealCue,
      total: prices.total,
      unit,
      last: extras.lastPurchase ?? "",
      stock: ProductCardPreview.mockStock(row.ean),
      qty: extras.qty ?? 0,
      variants: extras.variants,
      selectedVariant: extras.selectedVariant,
    };
  }

  function groupToCardPayload(group, listIndex, partner) {
    const cfg = {
      defaultSeller: partner.chrome?.defaultSeller || "Partner",
      attributeProfile: partner.attributeProfile || "catalog-class",
      catalogPartner: partner.catalogPartner || partner.id,
    };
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
        ...cfg,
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

  function showcaseListMount() {
    return (
      document.getElementById("catalog-list-root") ||
      document.getElementById("phone-scroll-main") ||
      document.getElementById("phone-scroll")
    );
  }

  function showcaseScrollViewport() {
    return document.getElementById("phone-scroll") || showcaseListMount();
  }

  function renderLabs(kind) {
    const listMount = showcaseListMount();
    const scrollViewport = showcaseScrollViewport();
    const phoneToolbar = document.getElementById("phone-toolbar");
    const plpHead = document.getElementById("phone-plp-scroll-head");
    const tpl = document.getElementById("tpl-product-card");
    if (!listMount || !tpl) return;
    phoneToolbar.hidden = true;
    if (plpHead) plpHead.hidden = true;
    const scenario = SCENARIOS[kind];
    if (!scenario) return;
    listMount.replaceChildren();
    scenario.cards.forEach((c) => listMount.append(ProductCardPreview.buildCard(tpl, c)));
    if (scrollViewport) scrollViewport.scrollTop = 0;
  }

  async function render(partner, query = "") {
    const listMount = showcaseListMount();
    const scrollViewport = showcaseScrollViewport();
    const phoneToolbar = document.getElementById("phone-toolbar");
    const toolbarMeta = document.getElementById("toolbar-meta");
    const tpl = document.getElementById("tpl-product-card");
    if (!listMount || !tpl || !partner) return;

    activePartner = partner;

    if (partner.flow === "labs") {
      renderLabs(partner.labsKind);
      return;
    }

    const chrome = partner.chrome || {};
    phoneToolbar.hidden = false;
    const plpHead = document.getElementById("phone-plp-scroll-head");
    if (plpHead) plpHead.hidden = false;

    try {
      const catalog = await loadCatalog(partner);
      const rowReady = rowFilter(partner);
      const q = query.trim().toLowerCase();
      let groups = [];
      if (typeof ProductCard3tpm !== "undefined") {
        if (!q) {
          groups = ProductCard3tpm.pickShowcaseGroups(catalog, 16, rowReady);
          groups = ProductCard3tpm.ensureShowcaseGroupsHaveTasks(groups, catalog, 2, rowReady);
        } else {
          groups = ProductCard3tpm.searchGroups(catalog, q, 30);
        }
      } else {
        groups = catalog.slice(0, 16).map((row, i) => ({ primary: row, siblings: [row], variantLabels: [] }));
      }

      const cards = groups.map((g, i) => {
        if (partner.attributeProfile === "variant-level" && typeof VariantShellCatalog !== "undefined") {
          return VariantShellCatalog.rowToCard(g.primary, i);
        }
        return groupToCardPayload(g, i, partner);
      });

      listMount.replaceChildren();
      const disclaimer = chrome.disclaimerKey
        ? ProductCardI18n.t(chrome.disclaimerKey)
        : ProductCardI18n.t("disclaimerVariantShell");
      listMount.append(
        Object.assign(document.createElement("p"), { className: "list-disclaimer", textContent: disclaimer }),
      );
      cards.forEach((c) => listMount.append(ProductCardPreview.buildCard(tpl, c)));
      if (scrollViewport) scrollViewport.scrollTop = 0;

      const total = catalog.length;
      const showcaseKey = chrome.toolbarShowcaseKey || "toolbarShowcaseVariantShell";
      const showcaseFn = ProductCardI18n.t(showcaseKey);
      if (toolbarMeta) {
        toolbarMeta.textContent = q
          ? ProductCardI18n.t("toolbarShowing")(cards.length, total)
          : typeof showcaseFn === "function"
            ? showcaseFn(cards.length, total)
            : `${cards.length} / ${total}`;
      }
    } catch (err) {
      listMount.replaceChildren(
        Object.assign(document.createElement("p"), {
          className: "list-disclaimer",
          textContent: ProductCardI18n.t("csvError")(err.message),
        }),
      );
      if (toolbarMeta) toolbarMeta.textContent = "";
    }
  }

  function wireSearch(partner) {
    const productSearch = document.getElementById("product-search");
    if (!productSearch || productSearch.dataset.showcaseWired) return;
    productSearch.dataset.showcaseWired = "1";
    let timer;
    productSearch.addEventListener("input", () => {
      if (partner?.flow !== "showcase") return;
      clearTimeout(timer);
      timer = setTimeout(() => render(partner, productSearch.value), 200);
    });
  }

  function resetCache() {
    catalogCache = null;
  }

  return { render, wireSearch, resetCache, renderLabs };
})();