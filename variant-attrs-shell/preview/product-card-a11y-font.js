/** Scales all typography inside `.phone` (simulates device font-size accessibility). */
const ProductCardA11yFont = (() => {
  const STORAGE_KEY = "bees-force-card-preview-font-scale";
  const DEFAULT = 1;
  const MIN = 0.85;
  const MAX = 1.6;
  const STEP = 0.05;

  function clamp(scale) {
    return Math.min(MAX, Math.max(MIN, scale));
  }

  function formatPct(scale) {
    return `${Math.round(scale * 100)}%`;
  }

  function readScale() {
    try {
      const v = parseFloat(sessionStorage.getItem(STORAGE_KEY));
      if (!Number.isNaN(v)) return clamp(v);
    } catch (_) {
      /* ignore */
    }
    return DEFAULT;
  }

  function persist(scale) {
    try {
      sessionStorage.setItem(STORAGE_KEY, String(scale));
    } catch (_) {
      /* ignore */
    }
  }

  function apply(scale) {
    const phone = document.querySelector(".phone");
    if (!phone) return;
    const s = clamp(scale);
    phone.style.setProperty("--a11y-font-scale", String(s));
    const out = document.getElementById("a11y-font-value");
    if (out) out.textContent = formatPct(s);
    const range = document.getElementById("a11y-font-range");
    if (range) range.value = String(s);
    persist(s);
  }

  function init() {
    const range = document.getElementById("a11y-font-range");
    if (!range) return;

    range.min = String(MIN);
    range.max = String(MAX);
    range.step = String(STEP);

    apply(readScale());

    range.addEventListener("input", () => apply(parseFloat(range.value)));

    const dec = document.getElementById("a11y-font-dec");
    const inc = document.getElementById("a11y-font-inc");
    if (dec) {
      dec.addEventListener("click", () => {
        apply(parseFloat(range.value) - STEP);
      });
    }
    if (inc) {
      inc.addEventListener("click", () => {
        apply(parseFloat(range.value) + STEP);
      });
    }

    const reset = document.getElementById("a11y-font-reset");
    if (reset) {
      reset.addEventListener("click", () => apply(DEFAULT));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return { apply, init };
})();
