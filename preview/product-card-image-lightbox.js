/** Full-screen product photo viewer for card preview prototypes. */
const ProductCardImageLightbox = (() => {
  let root = null;
  let imgEl = null;
  let closeBtn = null;
  let backdropEl = null;
  let mountParent = null;
  let lastFocus = null;

  function t(key, fallback) {
    if (typeof ProductCardI18n !== "undefined") {
      const v = ProductCardI18n.t(key);
      if (v) return v;
    }
    return fallback;
  }

  function ariaClose() {
    return t("productImageClose", "Close");
  }

  function ariaDialog() {
    return t("productImageFullscreen", "Product image");
  }

  function ariaOpen(name) {
    return t("productImageOpen", "View product image full screen");
  }

  function ensureRoot() {
    if (root) return;
    root = document.createElement("div");
    root.className = "product-image-lightbox";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");

    backdropEl = document.createElement("button");
    backdropEl.type = "button";
    backdropEl.className = "product-image-lightbox__backdrop";
    backdropEl.setAttribute("aria-label", ariaClose());

    closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "product-image-lightbox__close";
    closeBtn.setAttribute("aria-label", ariaClose());
    closeBtn.textContent = "×";

    const stage = document.createElement("div");
    stage.className = "product-image-lightbox__stage";
    imgEl = document.createElement("img");
    imgEl.className = "product-image-lightbox__img";
    imgEl.decoding = "async";
    stage.append(imgEl);

    root.append(backdropEl, closeBtn, stage);

    backdropEl.addEventListener("click", close);
    closeBtn.addEventListener("click", close);

    document.addEventListener("keydown", (e) => {
      if (!root || root.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    });

    window.addEventListener("preview-locale-change", () => {
      if (!root) return;
      root.setAttribute("aria-label", ariaDialog());
      backdropEl.setAttribute("aria-label", ariaClose());
      closeBtn.setAttribute("aria-label", ariaClose());
    });
  }

  function mountTo(parent) {
    if (mountParent === parent && root.parentElement === parent) return;
    parent.append(root);
    mountParent = parent;
    const inPhone = parent.classList.contains("phone");
    root.classList.toggle("product-image-lightbox--in-phone", inPhone);
  }

  function open(url, alt, originEl) {
    if (!url) return;
    ensureRoot();
    const phone = originEl?.closest?.(".phone");
    mountTo(phone || document.body);

    lastFocus = document.activeElement;
    ProductCardIdentifiers.applyProductImageFetchPolicy(imgEl, url);
    imgEl.src = url;
    imgEl.alt = alt || "";
    root.setAttribute("aria-label", ariaDialog());
    backdropEl.setAttribute("aria-label", ariaClose());
    closeBtn.setAttribute("aria-label", ariaClose());
    root.hidden = false;
    root.classList.add("product-image-lightbox--visible");
    closeBtn.focus();
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    root.classList.remove("product-image-lightbox--visible");
    imgEl.removeAttribute("src");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  function bindInteractiveImage(container, url, name) {
    if (container._imageLightboxAbort) {
      container._imageLightboxAbort.abort();
      container._imageLightboxAbort = null;
    }
    container.replaceChildren();
    container.classList.remove("product-card__image--interactive");
    container.removeAttribute("role");
    container.removeAttribute("tabindex");
    container.removeAttribute("aria-label");
    container.setAttribute("aria-hidden", "true");

    if (!url) {
      container.innerHTML = ProductCardIcons.packagePlaceholderMarkup();
      return;
    }

    const img = document.createElement("img");
    img.className = "product-card__photo";
    img.src = url;
    img.alt = "";
    img.loading = "lazy";
    ProductCardIdentifiers.applyProductImageFetchPolicy(img, url);
    img.draggable = false;
    img.addEventListener("error", () => {
      container.classList.remove("product-card__image--interactive");
      container.setAttribute("aria-hidden", "true");
      container.removeAttribute("role");
      container.removeAttribute("tabindex");
      container.removeAttribute("aria-label");
      container.innerHTML = ProductCardIcons.packagePlaceholderMarkup();
    });

    const openViewer = (e) => {
      e.preventDefault();
      e.stopPropagation();
      open(url, name, container);
    };

    container.classList.add("product-card__image--interactive");
    container.removeAttribute("aria-hidden");
    container.setAttribute("role", "button");
    container.setAttribute("tabindex", "0");
    container.setAttribute("aria-label", ariaOpen(name));

    const ac = new AbortController();
    container._imageLightboxAbort = ac;
    container.addEventListener("click", openViewer, { signal: ac.signal });
    container.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Enter" || e.key === " ") {
          openViewer(e);
        }
      },
      { signal: ac.signal },
    );

    container.append(img);
  }

  return { open, close, bindInteractiveImage };
})();