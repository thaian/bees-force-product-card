/**
 * Variant UI — Figma Product cards (Option Select 2.5 ≤3, Dropdown Menu + Tray ≥4).
 */
const ProductCardVariantSelect = (() => {
  const OPTION_SELECT_MAX = 3;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function variantAriaLabel() {
    return typeof ProductCardI18n !== "undefined"
      ? ProductCardI18n.t("tabVariant")
      : "Variant selector";
  }

  function trayTitle() {
    return typeof ProductCardI18n !== "undefined"
      ? ProductCardI18n.t("variantTrayTitle")
      : "Variant";
  }

  function dropdownAria() {
    return typeof ProductCardI18n !== "undefined"
      ? ProductCardI18n.t("variantDropdownAria")
      : "Choose variant";
  }

  function phoneRoot() {
    return document.querySelector(".phone");
  }

  /** @type {HTMLDivElement|null} */
  let trayEl = null;
  /** @type {((index: number) => void)|null} */
  let trayOnPick = null;

  function closeTray() {
    if (!trayEl) return;
    trayEl.hidden = true;
    trayOnPick = null;
    document.querySelectorAll(".variant-dropdown[aria-expanded='true']").forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  function ensureTray() {
    const phone = phoneRoot();
    if (!phone) return null;
    if (trayEl && phone.contains(trayEl)) return trayEl;

    trayEl = el("div", "variant-tray");
    trayEl.hidden = true;
    const dimmer = el("button", "variant-tray__dimmer");
    dimmer.type = "button";
    dimmer.setAttribute(
      "aria-label",
      typeof ProductCardI18n !== "undefined" ? ProductCardI18n.t("variantTrayClose") : "Close",
    );
    dimmer.addEventListener("click", () => closeTray());

    const sheet = el("div", "variant-tray__sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");

    const header = el("header", "variant-tray__header");
    header.append(el("span", "variant-tray__header-spacer", ""));
    const title = el("h2", "variant-tray__title");
    title.id = "variant-tray-title";
    sheet.setAttribute("aria-labelledby", title.id);
    header.append(title);
    const closeBtn = el("button", "variant-tray__close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", dimmer.getAttribute("aria-label") || "Close");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", () => closeTray());
    header.append(closeBtn);

    const body = el("div", "variant-tray__list");
    body.setAttribute("role", "radiogroup");
    sheet.append(header, body);
    trayEl.append(dimmer, sheet);
    phone.appendChild(trayEl);

    if (!window.__variantTrayEscapeBound) {
      window.__variantTrayEscapeBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && trayEl && !trayEl.hidden) closeTray();
      });
    }
    return trayEl;
  }

  /**
   * @param {string[]} labels
   * @param {number} selectedIndex
   * @param {(index: number) => void} onPick
   */
  function openTray(labels, selectedIndex, onPick) {
    const tray = ensureTray();
    if (!tray) return;

    const title = tray.querySelector(".variant-tray__title");
    const list = tray.querySelector(".variant-tray__list");
    title.textContent = trayTitle();
    list.replaceChildren();
    list.setAttribute("aria-label", variantAriaLabel());

    trayOnPick = onPick;
    labels.forEach((label, i) => {
      const item = el("button", "variant-tray__item");
      item.type = "button";
      item.setAttribute("role", "radio");
      const isSelected = i === selectedIndex;
      item.setAttribute("aria-checked", isSelected ? "true" : "false");
      if (isSelected) item.classList.add("variant-tray__item--selected");

      const labelEl = el("span", "variant-tray__item-label", label);
      const check = el("span", "variant-tray__check");
      check.setAttribute("aria-hidden", "true");
      check.hidden = !isSelected;
      item.append(labelEl, check);

      item.addEventListener("click", () => {
        list.querySelectorAll(".variant-tray__item").forEach((row) => {
          row.classList.remove("variant-tray__item--selected");
          row.setAttribute("aria-checked", "false");
          row.querySelector(".variant-tray__check").hidden = true;
        });
        item.classList.add("variant-tray__item--selected");
        item.setAttribute("aria-checked", "true");
        check.hidden = false;
        if (trayOnPick) trayOnPick(i);
        closeTray();
      });
      list.append(item);
    });

    tray.hidden = false;
  }

  function renderOptionSelect(variantsEl, labels, selectedIndex, onSelect) {
    variantsEl.classList.remove("product-card__variants--dropdown");
    variantsEl.replaceChildren();
    labels.forEach((label, i) => {
      const pill = el("button", "variant-pill");
      pill.type = "button";
      pill.setAttribute("role", "radio");
      const isSelected = i === selectedIndex;
      pill.setAttribute("aria-checked", isSelected ? "true" : "false");
      if (isSelected) pill.classList.add("variant-pill--selected");
      pill.textContent = label;
      pill.addEventListener("click", () => {
        variantsEl.querySelectorAll(".variant-pill").forEach((p) => {
          p.classList.remove("variant-pill--selected");
          p.setAttribute("aria-checked", "false");
        });
        pill.classList.add("variant-pill--selected");
        pill.setAttribute("aria-checked", "true");
        if (typeof onSelect === "function") onSelect(i);
      });
      variantsEl.append(pill);
    });
  }

  function renderDropdown(variantsEl, labels, selectedIndex, onSelect) {
    variantsEl.classList.add("product-card__variants--dropdown");
    variantsEl.replaceChildren();

    const trigger = el("button", "variant-dropdown");
    trigger.type = "button";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-label", dropdownAria());

    const value = el("span", "variant-dropdown__value", labels[selectedIndex] ?? labels[0]);
    const chevron = el("span", "variant-dropdown__chevron");
    chevron.setAttribute("aria-hidden", "true");
    trigger.append(value, chevron);

    trigger.addEventListener("click", () => {
      closeTray();
      trigger.setAttribute("aria-expanded", "true");
      openTray(labels, selectedIndex, (idx) => {
        if (typeof onSelect === "function") onSelect(idx);
        value.textContent = labels[idx] ?? value.textContent;
      });
    });

    variantsEl.append(trigger);
  }

  /**
   * @param {HTMLElement} variantsEl
   * @param {string[]|null|undefined} labels
   * @param {number} [selectedIndex]
   * @param {(index: number) => void} [onSelect]
   */
  function render(variantsEl, labels, selectedIndex, onSelect) {
    if (!variantsEl) return;
    if (!labels?.length || labels.length < 2) {
      variantsEl.hidden = true;
      variantsEl.replaceChildren();
      variantsEl.removeAttribute("role");
      variantsEl.removeAttribute("aria-label");
      variantsEl.classList.remove("product-card__variants--dropdown");
      return;
    }

    const selected = selectedIndex ?? 0;
    variantsEl.hidden = false;

    if (labels.length <= OPTION_SELECT_MAX) {
      variantsEl.setAttribute("role", "radiogroup");
      variantsEl.setAttribute("aria-label", variantAriaLabel());
      renderOptionSelect(variantsEl, labels, selected, onSelect);
      return;
    }

    variantsEl.removeAttribute("role");
    variantsEl.setAttribute("aria-label", variantAriaLabel());
    renderDropdown(variantsEl, labels, selected, onSelect);
  }

  return { render, closeTray, OPTION_SELECT_MAX };
})();
