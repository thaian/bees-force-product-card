/**
 * Legacy registry for product-card.js (hub tabs). Canonical partner list:
 * preview/partner-manifest.json + variant-attrs-shell.
 */
const ForcePartnerRegistry = (() => {
  const altaConfidence = (row) => String(row.confidence || "").trim().toLowerCase() === "alta";

  const variantRow = (row) =>
    Boolean(row.nome && row.imagem_url && (row.ean || row.codigo_produto));

  /** @type {Record<string, object>} */
  const PORTFOLIO_CATALOGS = {
    okajima: {
      csvPath: "data/okajima-portfolio-produtos.csv",
      statusKey: "okajimaStatus",
      disclaimerKey: "disclaimerOkajima",
      toolbarShowcaseKey: "toolbarShowcaseOkajima",
      defaultSeller: "Okajima",
      attributeProfile: "catalog-class",
      catalogPartner: "okajima",
      experience: "portfolio-list",
    },
    nestle: {
      csvPath: "data/nestle-philippines-portfolio-produtos.csv",
      statusKey: "nestleStatus",
      disclaimerKey: "disclaimerNestle",
      toolbarShowcaseKey: "toolbarShowcaseNestle",
      defaultSeller: "NESTLE",
      attributeProfile: "catalog-class",
      catalogPartner: "nestle",
      experience: "portfolio-list",
    },
    delizia: {
      csvPath: "data/delizia-portfolio-produtos.csv",
      statusKey: "deliziaStatus",
      disclaimerKey: "disclaimerDelizia",
      toolbarShowcaseKey: "toolbarShowcaseDelizia",
      defaultSeller: "DELIZIA",
      attributeProfile: "catalog-class",
      catalogPartner: "delizia",
      experience: "portfolio-list",
    },
    haleon: {
      csvPath: "data/haleon-portfolio-produtos.csv",
      statusKey: "haleonStatus",
      disclaimerKey: "disclaimerHaleon",
      toolbarShowcaseKey: "toolbarShowcaseHaleon",
      defaultSeller: "HALEON",
      attributeProfile: "catalog-class",
      catalogPartner: "haleon",
      experience: "portfolio-list",
    },
    lwc: {
      csvPath: "data/lwc-portfolio-produtos.csv",
      statusKey: "lwcStatus",
      disclaimerKey: "disclaimerLwc",
      toolbarShowcaseKey: "toolbarShowcaseLwc",
      defaultSeller: "LWC",
      attributeProfile: "catalog-class",
      catalogPartner: "lwc",
      experience: "portfolio-list",
    },
    vilanova: {
      csvPath: "../vila-nova-variant-attrs/data/vila-nova-portfolio-produtos.csv",
      statusKey: "vilanovaVariantStatus",
      disclaimerKey: "disclaimerVilanovaVariant",
      toolbarShowcaseKey: "toolbarShowcaseVilanova",
      defaultSeller: "Vila Nova Atacado",
      attributeProfile: "variant-level",
      catalogPartner: "vilanova",
      experience: "portfolio-list",
      catalogRowFilter: (row) => variantRow(row) && altaConfidence(row),
      forceFlowHref: "../vila-nova-variant-attrs/index.html",
      forceFlowLinkKey: "linkVilanovaForceFlow",
    },
    gama: {
      csvPath: "../gama-variant-attrs/data/gama-portfolio-produtos.csv",
      statusKey: "gamaVariantStatus",
      disclaimerKey: "disclaimerGamaVariant",
      toolbarShowcaseKey: "toolbarShowcaseGama",
      defaultSeller: "Distribuidora Gama",
      attributeProfile: "variant-level",
      catalogPartner: "gama",
      experience: "portfolio-list",
      catalogRowFilter: (row) => variantRow(row) && altaConfidence(row),
      forceFlowHref: "../gama-variant-attrs/index.html",
      forceFlowLinkKey: "linkGamaForceFlow",
    },
    donizete: {
      csvPath: "../donizete-variant-attrs/data/donizete-portfolio-produtos.csv",
      statusKey: "donizeteVariantStatus",
      disclaimerKey: "disclaimerDonizeteVariant",
      toolbarShowcaseKey: "toolbarShowcaseDonizete",
      defaultSeller: "Donizete Distribuidora",
      attributeProfile: "variant-level",
      catalogPartner: "donizete",
      experience: "portfolio-list",
      catalogRowFilter: (row) => variantRow(row) && altaConfidence(row),
      forceFlowHref: "../donizete-variant-attrs/index.html",
      forceFlowLinkKey: "linkDonizeteForceFlow",
    },
  };

  function getPartnerFromQuery() {
    const params = new URLSearchParams(location.search);
    const fromQuery = params.get("partner") || params.get("tab");
    if (fromQuery && PORTFOLIO_CATALOGS[fromQuery]) return fromQuery;
    const hash = (location.hash || "").replace(/^#/, "").trim();
    if (hash && PORTFOLIO_CATALOGS[hash]) return hash;
    return null;
  }

  function defaultCatalogRowFilter(row) {
    return Boolean(row.nome && row.ean);
  }

  function resolveCatalogRowFilter(cfg) {
    if (typeof cfg?.catalogRowFilter === "function") return cfg.catalogRowFilter;
    return defaultCatalogRowFilter;
  }

  function portfolioRowReady(row, cfg) {
    if (cfg?.attributeProfile === "variant-level") return variantRow(row);
    return Boolean(row.nome && row.ean && row.imagem_url);
  }

  return {
    PORTFOLIO_CATALOGS,
    getPartnerFromQuery,
    resolveCatalogRowFilter,
    portfolioRowReady,
  };
})();