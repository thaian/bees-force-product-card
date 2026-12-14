/**
 * Single Force preview — partner manifest, selector, PED vs showcase flows.
 */
const ForcePartnerRuntime = (() => {
  const STORAGE_KEY = "force-preview-partner";
  let manifest = null;
  let activeId = "__none__";
  let fptInitialized = false;

  function previewBase() {
    return location.protocol === "file:" ? "../preview/" : "preview/";
  }

  function rootPrefix() {
    return "../";
  }

  function t(key) {
    return ProductCardI18n.t(key);
  }

  function partnerLabel(p) {
    if (!p) return "";
    return ProductCardI18n.getLang() === "pt" ? p.label : p.labelEn || p.label;
  }

  async function loadManifest() {
    if (manifest) return manifest;
    const url = `${previewBase()}partner-manifest.json`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      manifest = await res.json();
      return manifest;
    } catch (err) {
      manifest = { version: 1, partners: [{ id: "__none__", label: "Nenhum", flow: "ped", enabled: true, catalog: { csv: "data/partners/none/portfolio-produtos.csv", rowFilter: "altaVariant" }, chrome: {} }] };
      return manifest;
    }
  }

  function getPartner(id) {
    return manifest?.partners?.find((p) => p.id === id) || null;
  }

  function readInitialPartnerId() {
    const params = new URLSearchParams(location.search);
    const fromQuery = params.get("partner");
    if (fromQuery && getPartner(fromQuery)) return fromQuery;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && getPartner(stored)) return stored;
    } catch {
      /* ignore */
    }
    return "__none__";
  }

  function persistPartner(id) {
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* ignore */
    }
    const url = new URL(location.href);
    if (id === "__none__") url.searchParams.delete("partner");
    else url.searchParams.set("partner", id);
    history.replaceState({}, "", url);
  }

  async function loadPedScript(src) {
    const url = `${src}${src.includes("?") ? "&" : "?"}v=${encodeURIComponent(src)}`;
    return new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = url;
      el.async = false;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error(`Failed ${src}`));
      document.body.appendChild(el);
    });
  }

  async function loadPedForPartner(partner) {
    if (partner.pedTasksScript) {
      delete globalThis.ForcePortfolioTasksData;
      await loadPedScript(`${rootPrefix()}${partner.pedTasksScript}`);
    } else if (partner.pedTasks) {
      const res = await fetch(`${rootPrefix()}${partner.pedTasks}`);
      const bundle = await res.json();
      ForcePortfolioTasks.setTasksBundle(bundle);
    } else {
      delete globalThis.ForcePortfolioTasksData;
      await loadPedScript(`${rootPrefix()}variant-attrs-shell/variant-shell-portfolio-tasks-data.js`);
    }
    ForcePortfolioTasks.applyTasksFromGlobal();
  }

  function setPhonePedMode(enabled) {
    const phone = document.querySelector(".phone--force-catalog");
    if (!phone) return;
    phone.classList.toggle("phone--partner-showcase", !enabled);
    const chrome = document.getElementById("force-visit-chrome");
    const navbar = document.getElementById("force-bottom-navbar");
    if (chrome) chrome.hidden = !enabled;
    if (navbar) navbar.hidden = !enabled;
    if (enabled) phone.classList.add("phone--view-tasks");
    else phone.classList.remove("phone--view-tasks", "phone--view-task-detail", "phone--view-catalog");
  }

  async function setPartner(id) {
    const partner = getPartner(id);
    if (!partner) return;
    activeId = id;
    persistPartner(id);

    const titleEl = document.querySelector("[data-partner-active-label]");
    if (titleEl) titleEl.textContent = partnerLabel(partner);

    VariantShellCatalog.configure(partner);
    ForcePartnerShowcase.resetCache();

    const productSearch = document.getElementById("product-search");
    if (productSearch) productSearch.value = "";
    const toolbar = document.getElementById("phone-toolbar");
    const plpScrollHead = document.getElementById("phone-plp-scroll-head");
    if (toolbar) toolbar.hidden = true;
    if (plpScrollHead) plpScrollHead.hidden = true;

    if (partner.flow === "ped") {
      setPhonePedMode(true);
      ForcePortfolioTasks.resetCatalogSession();
      await loadPedForPartner(partner);
      if (!fptInitialized) {
        ForcePortfolioTasks.init();
        fptInitialized = true;
      } else {
        ForcePortfolioTasks.reloadTasksFromGlobal();
      }
      ForcePortfolioTasks.openTasksHome();
      await VariantShellCatalog.ensureCatalogIndex(partner);
    } else if (partner.flow === "showcase") {
      setPhonePedMode(false);
      if (toolbar) toolbar.hidden = false;
      ForcePartnerShowcase.wireSearch(partner);
      await ForcePartnerShowcase.render(partner, "");
    } else if (partner.flow === "labs") {
      setPhonePedMode(false);
      ForcePartnerShowcase.renderLabs(partner.labsKind);
    }

    VariantShellPlpI18n.applyTopNavChrome();
    VariantShellPlpI18n.applyPlpChromeLabels();
    ForcePartnerChrome.applyTopNavBack();
  }

  function populateSelect(select) {
    select.replaceChildren();
    const none = getPartner("__none__");
    if (none) {
      const opt0 = document.createElement("option");
      opt0.value = "__none__";
      opt0.textContent = partnerLabel(none);
      select.append(opt0);
    }
    for (const p of manifest.partners || []) {
      if (p.id === "__none__" || p.enabled === false) continue;
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = partnerLabel(p);
      select.append(opt);
    }
    select.value = activeId;
  }

  async function init() {
    await loadManifest();
    activeId = readInitialPartnerId();

    const select = document.getElementById("partner-select");
    if (select) {
      populateSelect(select);
      select.addEventListener("change", () => {
        setPartner(select.value);
      });
    }

    await setPartner(activeId);

    window.addEventListener("preview-locale-change", async () => {
      if (select) populateSelect(select);
      const p = getPartner(activeId);
      if (!p) return;
      const titleEl = document.querySelector("[data-partner-active-label]");
      if (titleEl) titleEl.textContent = partnerLabel(p);
      if (p.flow === "showcase") {
        const q = document.getElementById("product-search")?.value ?? "";
        await ForcePartnerShowcase.render(p, q);
      }
    });

    window.addEventListener("preview-card-fields-change", async () => {
      const p = getPartner(activeId);
      if (!p) return;
      if (p.flow === "showcase") {
        const q = document.getElementById("product-search")?.value ?? "";
        await ForcePartnerShowcase.render(p, q);
      } else if (p.flow === "labs") {
        ForcePartnerShowcase.renderLabs(p.labsKind);
      }
    });

    window.addEventListener("preview-card-layout-change", async () => {
      const p = getPartner(activeId);
      if (!p) return;
      if (p.flow === "showcase") {
        const q = document.getElementById("product-search")?.value ?? "";
        await ForcePartnerShowcase.render(p, q);
      } else if (p.flow === "labs") {
        ForcePartnerShowcase.renderLabs(p.labsKind);
      }
    });
  }

  return { init, setPartner, getPartner, loadManifest, getActiveId: () => activeId };
})();