/**
 * Loads preview modules, partner runtime, and catalog shell.
 */
(function variantShellLoader() {
  const scroll = document.getElementById("phone-scroll");

  function showError(msg) {
    if (!scroll) return;
    scroll.replaceChildren();
    const p = document.createElement("p");
    p.className = "list-disclaimer";
    p.textContent = msg;
    scroll.append(p);
  }

  const PREVIEW_SCRIPTS = [
    "product-card-i18n.js?v=19",
    "product-card-a11y-font.js?v=1",
    "product-card-icons.js?v=3",
    "product-card-attributes.js?v=14",
    "product-card-deals.js?v=5",
    "product-card-pagination.js?v=1",
    "product-card-variant-select.js?v=1",
    "product-card-3tpm.js?v=3",
    "product-card-identifiers.js?v=2",
    "product-card-image-lightbox.js?v=2",
    "product-card-shared.js?v=26",
    "force-partner-chrome.js?v=1",
    "force-partner-showcase.js?v=2",
    "force-ped-purchase.js?v=1",
    "force-portfolio-tasks-i18n.js?v=6",
    "force-portfolio-tasks.js?v=13",
    "force-partner-runtime.js?v=2",
  ];

  const LOCAL_SCRIPTS = [
    "variant-shell-pricing.js?v=1",
    "variant-shell-plp-i18n.js?v=3",
    "variant-shell-plp.js?v=3",
    "variant-shell.js?v=4",
  ];

  function previewBases() {
    if (location.protocol === "file:") return ["../preview/"];
    return ["preview/"];
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = false;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error(`Failed: ${src}`));
      document.body.appendChild(el);
    });
  }

  async function loadPreviewChain() {
    const errors = [];
    for (const base of previewBases()) {
      let probeOk = false;
      try {
        await loadScript(base + PREVIEW_SCRIPTS[0]);
        probeOk = true;
        for (let i = 1; i < PREVIEW_SCRIPTS.length; i += 1) {
          await loadScript(base + PREVIEW_SCRIPTS[i]);
        }
        return base;
      } catch (err) {
        errors.push(`${base}: ${err.message || err}`);
        if (probeOk) throw err;
      }
    }
    throw new Error(errors.join(" · "));
  }

  async function boot() {
    try {
      await loadPreviewChain();
      if (scroll) {
        const hint = scroll.querySelector("#shell-boot-hint");
        if (hint) hint.remove();
      }
      for (const file of LOCAL_SCRIPTS) {
        await loadScript(file);
      }
    } catch (err) {
      const isFile = location.protocol === "file:";
      showError(
        isFile
          ? `Não foi possível carregar os scripts (${err.message}). Use ./serve.command.`
          : `Scripts não carregaram (${err.message}). Rode ./serve.command na raiz bees-force-new-product-card.`,
      );
    }
  }

  boot();
})();