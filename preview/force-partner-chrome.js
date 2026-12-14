/** Shared top-nav / PLP chrome hooks for partner runtime. */
const ForcePartnerChrome = (() => {
  function applyTopNavBack() {
    const topBack = document.querySelector(".force-top-nav__back");
    if (!topBack) return;
    if (typeof VariantShellPlpI18n !== "undefined") {
      topBack.setAttribute("aria-label", VariantShellPlpI18n.t("topNavBack"));
    } else if (typeof ProductCardI18n !== "undefined") {
      topBack.setAttribute("aria-label", ProductCardI18n.t("detailBack"));
    }
  }

  return { applyTopNavBack };
})();