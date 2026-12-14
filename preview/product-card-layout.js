/**
 * Product card layout modes — attrs grid (legacy) vs compact (Figma 11954:36899).
 */
const ProductCardLayout = (() => {
  const STORAGE_KEY = "bees-force-card-layout";
  const LAYOUT_ATTRS = "attrs-grid";
  const LAYOUT_COMPACT = "compact";
  const VALID = new Set([LAYOUT_ATTRS, LAYOUT_COMPACT]);

  let current = LAYOUT_ATTRS;

  function normalize(id) {
    return VALID.has(id) ? id : LAYOUT_ATTRS;
  }

  function applyToDocument() {
    if (typeof document === "undefined" || !document.body) return;
    document.body.dataset.cardLayout = current;
  }

  function persist(id) {
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* ignore */
    }
    if (typeof location === "undefined") return;
    const url = new URL(location.href);
    if (id === LAYOUT_ATTRS) url.searchParams.delete("cardLayout");
    else url.searchParams.set("cardLayout", id);
    history.replaceState({}, "", url);
  }

  function syncFromUrl() {
    if (typeof location !== "undefined") {
      const fromUrl = new URLSearchParams(location.search).get("cardLayout");
      if (fromUrl && VALID.has(fromUrl)) {
        current = fromUrl;
        applyToDocument();
        try {
          localStorage.setItem(STORAGE_KEY, fromUrl);
        } catch {
          /* ignore */
        }
        return;
      }
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && VALID.has(stored)) current = stored;
    } catch {
      /* ignore */
    }
    applyToDocument();
  }

  function getLayout() {
    return current;
  }

  function isCompact() {
    return current === LAYOUT_COMPACT;
  }

  function setLayout(id, options = {}) {
    const next = normalize(id);
    if (next === current && !options.force) return;
    current = next;
    applyToDocument();
    if (options.persist !== false) persist(next);
    if (options.notify !== false && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("preview-card-layout-change"));
    }
  }

  function resolveContainerDescription(card) {
    if (card?.containerDescription) return String(card.containerDescription).trim();
    if (card?.catalogRow && typeof ProductCardAttributes !== "undefined") {
      return ProductCardAttributes.buildContainerDescription(card.catalogRow);
    }
    return "";
  }

  function applyCardLayoutSections(node, card) {
    if (!node) return;
    const logisticsEl = node.querySelector(".product-card__logistics");
    const sellerRow = node.querySelector(".product-card__seller");
    const attrsEl = node.querySelector(".product-card__attrs");

    if (isCompact()) {
      if (sellerRow) sellerRow.hidden = true;
      const desc = resolveContainerDescription(card);
      const seller = card?.seller ? String(card.seller).trim() : "";
      if (logisticsEl) {
        const containerSpan = logisticsEl.querySelector(".logistics-container");
        const sellerLabel = logisticsEl.querySelector(".logistics-seller-label");
        const sellerName = logisticsEl.querySelector(".logistics-seller-name");
        if (containerSpan) containerSpan.textContent = desc;
        if (sellerName) sellerName.textContent = seller;
        if (sellerLabel && typeof ProductCardI18n !== "undefined") {
          sellerLabel.textContent = ProductCardI18n.t("logisticsSellerLabel");
        }
        const sep = logisticsEl.querySelector(".logistics-sep");
        if (sep) sep.hidden = !(desc && seller);
        if (sellerLabel) sellerLabel.hidden = !seller;
        if (sellerName) sellerName.hidden = !seller;
        logisticsEl.hidden = !(desc || seller);
      }
      if (attrsEl) {
        attrsEl.hidden = true;
        attrsEl.replaceChildren();
      }
      return;
    }

    if (logisticsEl) logisticsEl.hidden = true;
    if (sellerRow) sellerRow.hidden = false;
  }

  function refreshLayoutSwitchUi(rootId) {
    const root = document.getElementById(rootId);
    if (!root) return;
    root.querySelectorAll("[data-card-layout]").forEach((btn) => {
      const active = btn.dataset.cardLayout === current;
      btn.classList.toggle("lang-switch__btn--active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (typeof ProductCardI18n !== "undefined") {
      root.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = ProductCardI18n.t(key);
      });
    }
  }

  function initLayoutSwitch(rootId) {
    syncFromUrl();
    refreshLayoutSwitchUi(rootId);
    const root = document.getElementById(rootId);
    root?.querySelectorAll("[data-card-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.cardLayout) setLayout(btn.dataset.cardLayout);
      });
    });
    window.addEventListener("preview-locale-change", () => refreshLayoutSwitchUi(rootId));
    window.addEventListener("preview-card-layout-change", () => refreshLayoutSwitchUi(rootId));
  }

  return {
    LAYOUT_ATTRS,
    LAYOUT_COMPACT,
    getLayout,
    setLayout,
    isCompact,
    syncFromUrl,
    initLayoutSwitch,
    applyCardLayoutSections,
  };
})();