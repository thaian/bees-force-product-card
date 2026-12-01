/** Commercial deal tags — Figma Product Card 11733:41268 / Tag 2.1 */
const ProductCardDeals = (() => {
  /** Illustrative % — stable per EAN (5–25). */
  function mockDiscountPercent(seed) {
    const digits = String(seed ?? "").replace(/\D/g, "");
    const n = parseInt(digits.slice(-3), 10) || 10;
    return 5 + (n % 21);
  }

  function mockDiscountLabel(seed, lang) {
    const resolved =
      lang ?? (typeof ProductCardI18n !== "undefined" ? ProductCardI18n.getLang() : "pt");
    const pct = mockDiscountPercent(seed);
    return resolved === "en" ? `${pct}% off` : `${pct}% de desconto`;
  }

  const ICONS = {
    crosshair: "icons/icon-crosshair.svg",
    "club-b": "icons/icon-club-b.svg",
    recycle: "icons/icon-recycle-bottle.svg",
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /** @returns {{ text: string, variant: string, icon?: string }} */
  function resolveCommercialTag(label) {
    const raw = String(label ?? "").trim();
    const key = raw.toLowerCase();

    if (key === "task" || key === "tarefa") {
      const text =
        typeof ProductCardI18n !== "undefined" ? ProductCardI18n.t("tagTask") : "Task";
      return { text, variant: "task", icon: "crosshair" };
    }
    if (key.includes("club b") || key.includes("points offer") || key.includes("oferta de pontos")) {
      const text =
        typeof ProductCardI18n !== "undefined"
          ? ProductCardI18n.t("tagPointsOffer")
          : "Points offer";
      return { text, variant: "yellow", icon: "club-b" };
    }
    if (key.includes("returnable") || key.includes("retornável") || key === "combo") {
      const text =
        typeof ProductCardI18n !== "undefined" ? ProductCardI18n.t("tagReturnable") : "Returnable";
      return { text, variant: "purple", icon: "recycle" };
    }
    if (key.includes("desconto") || key.includes(" off") || key.includes("%")) {
      return { text: raw, variant: "green" };
    }
    return { text: raw, variant: "green" };
  }

  function appendCommercialTag(container, label) {
    const spec = resolveCommercialTag(label);
    const tag = el("span", `tag tag--${spec.variant}`);
    if (spec.icon && ICONS[spec.icon]) {
      const img = document.createElement("img");
      img.src = ICONS[spec.icon];
      img.alt = "";
      img.width = 16;
      img.height = 16;
      img.className = "tag__icon";
      img.decoding = "async";
      tag.append(img);
    }
    tag.append(el("span", "tag__label", spec.text));
    container.append(tag);
  }

  function cardHasDeals(card) {
    const tags = (card.tags ?? []).filter(Boolean);
    return tags.length > 0 || Boolean(card.discount);
  }

  function renderDeals(container, card) {
    container.replaceChildren();
    if (!cardHasDeals(card)) {
      container.hidden = true;
      return;
    }
    container.hidden = false;

    const tags = (card.tags ?? []).filter(Boolean);
    const multiTagRow = tags.length > 0;
    const showLimits = Boolean(card.limits) && (card.dealCue ?? !multiTagRow);

  const discountLabel =
      card.discount && !tags.some((t) => String(t).toLowerCase().includes("%")) ? card.discount : null;

    if (!multiTagRow && discountLabel) {
      const row = el("div", "deals-discount-row");
      appendCommercialTag(row, discountLabel);
      if (showLimits) {
        row.append(el("p", "deals-copy", card.limits));
      }
      container.append(row);
      return;
    }

    tags.forEach((t) => appendCommercialTag(container, t));
    if (discountLabel) {
      appendCommercialTag(container, discountLabel);
    }
  }

  return {
    mockDiscountPercent,
    mockDiscountLabel,
    resolveCommercialTag,
    cardHasDeals,
    renderDeals,
  };
})();
