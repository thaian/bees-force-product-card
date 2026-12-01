/** HEXA / DSM icon paths for static product card preview. */
const ProductCardIcons = (() => {
  const base = "icons";
  const paths = {
    building: `${base}/icon-building.svg`,
    package: `${base}/icon-package.svg`,
    minus: `${base}/icon-minus.svg`,
    plus: `${base}/icon-plus.svg`,
    trash: `${base}/icon-trash.svg`,
  };

  function img(src, size, className = "") {
    const cls = className ? ` class="${className}"` : "";
    return `<img src="${src}" alt="" width="${size}" height="${size}"${cls} decoding="async" />`;
  }

  function packagePlaceholderMarkup() {
    return img(paths.package, 28, "product-card__photo product-card__photo--placeholder");
  }

  function quantifierDecrementMarkup(quantity) {
    const icon = quantity <= 1 ? paths.trash : paths.minus;
    const size = quantity <= 1 ? 16 : 12;
    return img(icon, size, "quantifier__icon");
  }

  function quantifierPlusMarkup() {
    return img(paths.plus, 12, "quantifier__icon");
  }

  function applyQuantifierIcons(decrementBtn, plusBtn, quantity) {
    const decIcon = decrementBtn.querySelector(".quantifier__icon-wrap");
    const plusIcon = plusBtn.querySelector(".quantifier__icon-wrap");
    if (decIcon) decIcon.innerHTML = quantifierDecrementMarkup(quantity);
    if (plusIcon) plusIcon.innerHTML = quantifierPlusMarkup();
  }

  /** ~17% of SKUs — stable per EAN digits (djb2 on strings was skewed on GTINs). */
  function hasMockTaskTag(seed) {
    const digits = String(seed ?? "").replace(/\D/g, "");
    if (!digits) return false;
    const tail = parseInt(digits.slice(-2), 10);
    if (Number.isNaN(tail)) return false;
    return tail % 6 === 0;
  }

  function ensureShowcaseHasTasks(picked, catalog, minTasks = 2, rowReady = () => true) {
    const ready = (row) => rowReady(row) && Boolean(row);
    const hasTask = (row) =>
      hasMockTaskTag(row.ean || row.sku || row.nome);
    let taskCount = picked.filter((row) => ready(row) && hasTask(row)).length;
    if (taskCount >= minTasks) return picked.slice();

    const next = picked.slice();
    const pool = catalog.filter(
      (row) => ready(row) && hasTask(row) && !next.includes(row),
    );

    for (let i = 0; i < next.length && taskCount < minTasks && pool.length; i += 1) {
      if (!ready(next[i]) || hasTask(next[i])) continue;
      next[i] = pool.shift();
      taskCount += 1;
    }
    return next;
  }

  return {
    paths,
    packagePlaceholderMarkup,
    quantifierDecrementMarkup,
    quantifierPlusMarkup,
    applyQuantifierIcons,
    hasMockTaskTag,
    ensureShowcaseHasTasks,
  };
})();
