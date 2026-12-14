/** Load the shared Force preview runtime for one fixed mobile-only module. */
(function loadVariantModule() {
  const PREVIEW_SCRIPTS = [
    "product-card-i18n.js?v=24", "product-card-a11y-font.js?v=1", "product-card-icons.js?v=3",
    "product-card-layout.js?v=2", "product-card-compact-config.js?v=6", "product-card-attributes.js?v=16",
    "product-card-deals.js?v=10", "product-card-pagination.js?v=1", "product-card-variant-select.js?v=1",
    "product-card-3tpm.js?v=3", "product-card-identifiers.js?v=3",
    "product-card-shared.js?v=32", "force-partner-chrome.js?v=1", "force-partner-showcase.js?v=4",
    "force-ped-purchase.js?v=1", "force-portfolio-tasks-i18n.js?v=6", "force-portfolio-tasks.js?v=17",
    "force-partner-runtime.js?v=6",
  ];
  const LOCAL_SCRIPTS = ["variant-shell-pricing.js?v=1", "variant-shell-plp-i18n.js?v=3", "variant-shell-plp.js?v=3", "variant-shell.js?v=5"];
  const config = window.VARIANT_MODULE_CONFIG || {};
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Failed: ${src}`));
      document.body.append(script);
    });
  }
  function setFixedConfiguration() {
    const url = new URL(location.href);
    url.searchParams.set("partner", config.partner || "__none__");
    url.searchParams.set("cardLayout", "compact");
    history.replaceState({}, "", url);
    if (typeof ProductCardLayout !== "undefined") ProductCardLayout.setLayout("compact", { persist: false, notify: false, force: true });
    const storageKey = "bees-force-compact-card-fields";
    let previousFields = null;
    try { previousFields = localStorage.getItem(storageKey); } catch { /* ignore */ }
    if (typeof ProductCardCompactConfig !== "undefined") {
      for (const [key, enabled] of Object.entries(config.fields || {})) ProductCardCompactConfig.setField(key, enabled);
    }
    try {
      if (previousFields === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, previousFields);
    } catch { /* ignore */ }
  }
  function openCatalogWhenReady(attempt = 0) {
    if (typeof ForcePortfolioTasks !== "undefined" && document.getElementById("force-start-order")) {
      ForcePortfolioTasks.openCatalog();
      return;
    }
    if (attempt < 100) window.setTimeout(() => openCatalogWhenReady(attempt + 1), 50);
  }
  async function boot() {
    try {
      for (const file of PREVIEW_SCRIPTS) await loadScript(`../preview/${file}`);
      setFixedConfiguration();
      await loadScript("../variant-product-detail-v8.js?v=13");
      VariantProductDetailV8.install();
      for (const file of LOCAL_SCRIPTS) await loadScript(file);
      openCatalogWhenReady();
    } catch (error) {
      const main = document.getElementById("phone-scroll-main");
      if (!main) return;
      main.replaceChildren();
      const message = document.createElement("p");
      message.className = "list-disclaimer";
      message.setAttribute("role", "alert");
      message.textContent = "Não foi possível carregar o catálogo.";
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Tentar novamente";
      retry.addEventListener("click", () => window.location.reload());
      main.append(message, retry);
    }
  }
  boot();
})();
