/** Pagination 2.1 — Figma 75ujxScpbSj3k6RqMH6bqU node 18:7745 */
const CatalogPagination = (() => {
  function t(key, ...args) {
    if (typeof ProductCardI18n !== "undefined") {
      const val = ProductCardI18n.t(key);
      if (typeof val === "function") return val(...args);
      if (val) return val;
    }
    if (typeof ProductCardI18n === "undefined") {
      const en = {
        paginationNav: "Catalog pagination",
        paginationPrev: "Previous page",
        paginationNext: "Next page",
        paginationRange: (start, end, total) => `${start} - ${end} of ${total}`,
        paginationPageOf: (page, pages) => `${page} of ${pages}`,
      };
      const fn = en[key];
      return typeof fn === "function" ? fn(...args) : fn ?? key;
    }
    const val = ProductCardI18n.t(key);
    return typeof val === "function" ? val(...args) : val;
  }

  function clampPage(page, totalPages) {
    const max = Math.max(1, totalPages);
    return Math.min(Math.max(1, page), max);
  }

  /**
   * @param {HTMLElement} scroll
   * @param {{ page: number, pageSize: number, totalItems: number, onPageChange: (n: number) => void }} opts
   */
  function mount(scroll, { page, pageSize, totalItems, onPageChange }) {
    scroll.querySelector(".catalog-pagination")?.remove();
    if (!totalItems || !pageSize) return page;

    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = clampPage(page, totalPages);
    const start = (safePage - 1) * pageSize + 1;
    const end = Math.min(safePage * pageSize, totalItems);

    const nav = document.createElement("nav");
    nav.className = "catalog-pagination";
    nav.setAttribute("role", "navigation");
    nav.setAttribute("aria-label", t("paginationNav"));

    const range = document.createElement("p");
    range.className = "catalog-pagination__range";
    range.textContent = t("paginationRange", start, end, totalItems);

    const control = document.createElement("div");
    control.className = "catalog-pagination__control";

    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "catalog-pagination__nav catalog-pagination__nav--prev";
    prev.disabled = safePage <= 1;
    prev.setAttribute("aria-label", t("paginationPrev"));

    const indicator = document.createElement("span");
    indicator.className = "catalog-pagination__indicator";
    indicator.textContent = t("paginationPageOf", safePage, totalPages);

    const next = document.createElement("button");
    next.type = "button";
    next.className = "catalog-pagination__nav catalog-pagination__nav--next";
    next.disabled = safePage >= totalPages;
    next.setAttribute("aria-label", t("paginationNext"));

    prev.addEventListener("click", () => {
      if (safePage > 1) onPageChange(safePage - 1);
    });
    next.addEventListener("click", () => {
      if (safePage < totalPages) onPageChange(safePage + 1);
    });

    control.append(prev, indicator, next);
    nav.append(range, control);
    scroll.appendChild(nav);

    return safePage;
  }

  return { mount, clampPage };
})();