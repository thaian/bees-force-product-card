/**
 * Compact card (Figma) — toggles for optional fields. Image, name, and price always on.
 */
const ProductCardCompactConfig = (() => {
  const STORAGE_KEY = "bees-force-compact-card-fields";

  const FIELD_KEYS = [
    "sku",
    "ean",
    "pack",
    "seller",
    "taskBadge",
    "commercialDeals",
    "quantifier",
    "stock",
    "lastPurchase",
  ];

  const DEFAULTS = {
    sku: true,
    ean: true,
    pack: true,
    seller: true,
    taskBadge: true,
    commercialDeals: true,
    quantifier: true,
    stock: true,
    lastPurchase: true,
  };

  /** @type {Record<string, boolean>} */
  let fields = { ...DEFAULTS };

  function isActive() {
    return typeof ProductCardLayout !== "undefined" && ProductCardLayout.isCompact();
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      FIELD_KEYS.forEach((key) => {
        if (typeof parsed[key] === "boolean") fields[key] = parsed[key];
      });
      if (typeof parsed.identifiers === "boolean") {
        if (typeof parsed.sku !== "boolean") fields.sku = parsed.identifiers;
        if (typeof parsed.ean !== "boolean") fields.ean = parsed.identifiers;
      }
      if (typeof parsed.logistics === "boolean") {
        if (typeof parsed.pack !== "boolean") fields.pack = parsed.logistics;
        if (typeof parsed.seller !== "boolean") fields.seller = parsed.logistics;
      }
    } catch {
      fields = { ...DEFAULTS };
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fields));
    } catch {
      /* ignore */
    }
  }

  function getFields() {
    return { ...fields };
  }

  function getField(key) {
    return fields[key] !== false;
  }

  function setField(key, enabled) {
    if (!FIELD_KEYS.includes(key)) return;
    fields[key] = Boolean(enabled);
    persist();
    window.dispatchEvent(new CustomEvent("preview-card-fields-change"));
  }

  function fieldLabelKey(key) {
    return `compactField_${key}`;
  }

  function refreshPanelUi() {
    const panel = document.getElementById("card-fields-panel");
    if (!panel) return;
    panel.hidden = !isActive();
    panel.querySelectorAll("[data-compact-field]").forEach((input) => {
      const key = input.dataset.compactField;
      if (!key) return;
      input.checked = getField(key);
    });
    if (typeof ProductCardI18n !== "undefined") {
      panel.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = ProductCardI18n.t(key);
      });
    }
  }

  /** Figma 11985:59761 — price + stock/last on one row when picker is off. */
  function restoreTrailLayout(node) {
    if (!node) return;
    const buy = node.querySelector(".product-card__buy");
    const footer = node.querySelector(".product-card__footer");
    const trail = buy?.querySelector(".product-card__trail");
    if (trail && footer) {
      while (trail.firstChild) footer.append(trail.firstChild);
      trail.remove();
    }
    if (footer) footer.hidden = false;
    node.classList.remove("product-card--compact-trail");
  }

  function applyTrailLayout(node) {
    const buy = node.querySelector(".product-card__buy");
    const footer = node.querySelector(".product-card__footer");
    if (!buy || !footer) return;
    let trail = buy.querySelector(".product-card__trail");
    if (!trail) {
      trail = document.createElement("div");
      trail.className = "product-card__trail";
      buy.append(trail);
    }
    if (footer.parentElement === node && footer.childElementCount > 0) {
      while (footer.firstChild) trail.append(footer.firstChild);
    }
    footer.hidden = true;
    const trailVisible = Array.from(trail.children).some((child) => !child.hidden);
    trail.hidden = !trailVisible;
    node.classList.add("product-card--compact-trail");
  }

  function initPanel() {
    load();
    const panel = document.getElementById("card-fields-panel");
    if (!panel) return;
    panel.querySelectorAll("[data-compact-field]").forEach((input) => {
      input.addEventListener("change", () => {
        setField(input.dataset.compactField, input.checked);
      });
    });
    refreshPanelUi();
    window.addEventListener("preview-card-layout-change", refreshPanelUi);
    window.addEventListener("preview-locale-change", refreshPanelUi);
  }

  function applyToCardNode(node, card) {
    if (!node || !isActive()) {
      restoreTrailLayout(node);
      node?.removeAttribute("data-show-quantifier");
      FIELD_KEYS.forEach((k) => node?.removeAttribute(`data-show-${k}`));
      node?.classList.remove("product-card--compact-trail");
      return;
    }

    FIELD_KEYS.forEach((key) => {
      node.setAttribute(`data-show-${key}`, getField(key) ? "true" : "false");
    });

    const codes = node.querySelector(".product-card__codes");
    const showSku = getField("sku");
    const showEan = getField("ean");
    if (codes) {
      if (!showSku && !showEan) {
        codes.hidden = true;
      } else if (typeof ProductCardIdentifiers !== "undefined" && card) {
        const locale =
          typeof ProductCardI18n !== "undefined" ? ProductCardI18n.getLang() : "en";
        const html = ProductCardIdentifiers.formatCodesLine(card.ean, card.sku, locale, {
          showEan,
          showSku,
        });
        codes.innerHTML = html;
        codes.hidden = !html.trim();
      } else {
        codes.hidden = false;
      }
    }

    const logistics = node.querySelector(".product-card__logistics");
    if (logistics) {
      const showPack = getField("pack");
      const showSellerField = getField("seller");
      const desc =
        card?.containerDescription ??
        (card?.catalogRow && typeof ProductCardAttributes !== "undefined"
          ? ProductCardAttributes.buildContainerDescription(card.catalogRow)
          : "");
      const sellerText = card?.seller ? String(card.seller).trim() : "";
      const hasPack = Boolean(showPack && desc);
      const hasSeller = Boolean(showSellerField && sellerText);
      const containerSpan = logistics.querySelector(".logistics-container");
      const sep = logistics.querySelector(".logistics-sep");
      const sellerLabel = logistics.querySelector(".logistics-seller-label");
      const sellerName = logistics.querySelector(".logistics-seller-name");
      if (containerSpan) {
        containerSpan.textContent = desc;
        containerSpan.hidden = !hasPack;
      }
      if (sellerLabel) sellerLabel.hidden = !hasSeller;
      if (sellerName) {
        sellerName.textContent = sellerText;
        sellerName.hidden = !hasSeller;
      }
      if (sep) sep.hidden = !(hasPack && hasSeller);
      logistics.hidden = !(hasPack || hasSeller);
    }

    const deals = node.querySelector(".product-card__deals");
    if (deals) {
      const hasDeals =
        typeof ProductCardDeals !== "undefined" && ProductCardDeals.cardHasDeals(card);
      if (!getField("commercialDeals") || !hasDeals) {
        deals.hidden = true;
      } else {
        deals.hidden = false;
        deals.querySelectorAll(".tag--task").forEach((tag) => {
          tag.hidden = !getField("taskBadge");
        });
        const dealsVisible = Array.from(deals.children).some((child) => {
          if (child.hidden) return false;
          if (child.classList.contains("tag")) return true;
          if (child.classList.contains("deals-copy")) return true;
          if (child.classList.contains("deals-discount-row")) {
            return (
              child.querySelector(".tag:not([hidden])") ||
              (child.querySelector(".deals-copy") && !child.querySelector(".deals-copy")?.hidden)
            );
          }
          return false;
        });
        if (!dealsVisible) deals.hidden = true;
      }
    }

    const buy = node.querySelector(".product-card__buy");
    const price = node.querySelector(".product-card__price");
    const quantifier = node.querySelector(".quantifier");
    const footer = node.querySelector(".product-card__footer");
    const last = node.querySelector(".last-purchase");
    const stock = node.querySelector(".stock");

    if (price) price.hidden = false;
    if (quantifier) quantifier.hidden = !getField("quantifier");
    if (last) last.hidden = !getField("lastPurchase") || !card?.last;
    if (stock) stock.hidden = !getField("stock");

    const showPicker = getField("quantifier");
    node.setAttribute("data-show-quantifier", showPicker ? "true" : "false");

    if (showPicker) {
      restoreTrailLayout(node);
      if (footer) {
        footer.hidden =
          !getField("stock") && !(getField("lastPurchase") && card?.last);
      }
    } else {
      applyTrailLayout(node);
    }

    if (typeof ProductCardDeals !== "undefined") {
      ProductCardDeals.renderTaskImageBadge(node);
    }

    const variantsEl = node.querySelector(".product-card__variants");
    if (variantsEl) {
      variantsEl.hidden = true;
      variantsEl.replaceChildren();
    }
  }

  return {
    FIELD_KEYS,
    getFields,
    getField,
    setField,
    initPanel,
    refreshPanelUi,
    applyToCardNode,
    isActive,
  };
})();