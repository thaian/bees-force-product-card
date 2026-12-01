/**
 * PED progress ↔ “última compra” — só SKUs já contabilizados no progresso do grupo.
 * Janela mock: tarefas abertas até ~30 dias.
 */
const ForcePedPurchase = (() => {
  /** @type {Map<string, { qty: number, daysAgo: number }>} */
  let soldBySku = null;

  function hash(str) {
    let h = 0;
    const s = String(str);
    for (let i = 0; i < s.length; i += 1) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function parseBrMoney(part) {
    const t = String(part || "").trim();
    if (/^\d{1,3}(\.\d{3})+$/.test(t)) return parseInt(t.replace(/\./g, ""), 10);
    if (t.includes(",")) return parseFloat(t.replace(/\./g, "").replace(",", ".")) || 0;
    return parseFloat(t) || 0;
  }

  /**
   * @param {string} label groupProgress
   * @param {number} productCount
   */
  function parseDoneCount(label, productCount) {
    const s = String(label || "").trim();
    const count = s.match(/(\d+)\s*\/\s*(\d+)/);
    if (count) {
      const done = Math.min(parseInt(count[1], 10), productCount);
      return done;
    }
    const money = s.match(/R\$\s*([\d.\s]+)\s*\/\s*R\$\s*([\d.\s]+)/i);
    if (money) {
      const cur = parseBrMoney(money[1]);
      const target = parseBrMoney(money[2]);
      if (cur <= 0 || target <= 0 || productCount === 0) return 0;
      const ratio = cur / target;
      if (ratio >= 0.98) return productCount;
      if (ratio <= 0) return 0;
      return Math.min(productCount, Math.max(1, Math.ceil(ratio * productCount)));
    }
    return 0;
  }

  /** Unidades plausíveis B2B (mín. 1 por SKU exigido no PED). */
  function purchaseForSoldSku(sku, positionInGroup) {
    const h = hash(sku);
    const qtyBase = 1 + (h % 3);
    const qtyExtra = h % 9 === 0 ? 4 + (h % 5) : h % 5 === 0 ? 2 : 0;
    const qty = qtyBase + qtyExtra;
    const daysAgo = Math.min(28, Math.max(1, 1 + positionInGroup * 4 + (h % 5)));
    return { qty, daysAgo };
  }

  function enrichProductsForGroup(products, group) {
    const list = Array.isArray(products) ? products : [];
    const done = parseDoneCount(group?.groupProgress, list.length);
    return list.map((p, i) => {
      if (i >= done) return { ...p };
      const purchase = p.purchase || purchaseForSoldSku(p.sku, i);
      return { ...p, purchase };
    });
  }

  function rebuildFromTasks(tasks) {
    soldBySku = new Map();
    for (const task of tasks || []) {
      for (const group of task.detail?.groups || []) {
        const enriched = enrichProductsForGroup(group.products, group);
        for (const p of enriched) {
          if (p.purchase) soldBySku.set(String(p.sku).trim(), p.purchase);
        }
      }
    }
  }

  function invalidate() {
    soldBySku = null;
  }

  function ensureMap() {
    if (soldBySku) return;
    const data = globalThis.ForcePortfolioTasksData;
    const tasks =
      typeof data?.tasks !== "undefined"
        ? data.tasks
        : [];
    rebuildFromTasks(tasks);
  }

  function lookup(sku) {
    const key = String(sku || "").trim();
    if (!key) return null;
    ensureMap();
    return soldBySku.get(key) || null;
  }

  function formatLast(purchase) {
    if (!purchase?.qty || !purchase?.daysAgo) return "";
    if (typeof ProductCardI18n === "undefined") {
      return `${purchase.qty} purchased ${purchase.daysAgo} days ago`;
    }
    return ProductCardI18n.formatLastPurchaseFromParts(purchase.qty, purchase.daysAgo);
  }

  function lastForDetailItem(item) {
    if (item?.purchase) return formatLast(item.purchase);
    const fromMap = lookup(item?.sku);
    return fromMap ? formatLast(fromMap) : "";
  }

  function rowKeys(row) {
    return [row?.codigo_produto, row?.ean].map((v) => String(v || "").trim()).filter(Boolean);
  }

  /**
   * Catálogo: PED vendido → última compra; PED pendente → sem chip; demais → comportamento demo.
   */
  function lastForCatalogRow(row, index, extra, pedProgramSkus) {
    if (typeof extra?.lastPurchase === "string") return extra.lastPurchase;
    for (const key of rowKeys(row)) {
      const purchase = lookup(key);
      if (purchase) return formatLast(purchase);
    }
    const keys = rowKeys(row);
    if (pedProgramSkus && keys.some((k) => pedProgramSkus.has(k))) return "";
    return index % 3 === 0 && typeof ProductCardI18n !== "undefined"
      ? ProductCardI18n.formatLastPurchaseFromParts((index % 5) + 1, Math.min(28, (index % 9) + 1))
      : "";
  }

  const api = {
    enrichProductsForGroup,
    rebuildFromTasks,
    invalidate,
    lookup,
    formatLast,
    lastForDetailItem,
    lastForCatalogRow,
    parseDoneCount,
  };

  globalThis.ForcePedPurchase = api;
  return api;
})();