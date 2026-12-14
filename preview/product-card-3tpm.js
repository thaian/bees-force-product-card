/**
 * Flat SKU → 3TPM-style groups (Product + Variant identity, Item packaging on the card).
 * Illustrative heuristic for static preview — not the production PMD/iPMO matcher.
 *
 * Product key: nome minus Item tail tokens + marca + fornecedor.
 * Variant pills: Item labels (C/n, LnPm, volume, etc.) per sibling SKU.
 */
const ProductCard3tpm = (() => {
  /** Item-tier tails common on distributor flat SKU names (Brazil HPC). */
  const ITEM_TAIL_PATTERNS = [
    /\s+L\d+P\d+$/i,
    /\s+C\/\d+$/i,
    /\s+CX\/\d+$/i,
    /\s+FD\/\d+$/i,
    /\s+\(\s*C\s*\)$/i,
    /\s+PROMO$/i,
    /\s+DP$/i,
    /\s+FDS$/i,
    /\s+REFIL$/i,
    /\s+UN$/i,
    /\s+\d+\s*ML$/i,
    /\s+\d+\s*G$/i,
    /\s+\d+X\d+G$/i,
  ];

  /**
   * @param {string} nome
   * @returns {{ productTitle: string, itemLabel: string, variantTail: string }}
   */
  function splitFlatSkuName(nome) {
    let rest = String(nome ?? "").trim();
    const itemParts = [];

    for (let round = 0; round < 4; round += 1) {
      let matched = false;
      for (const re of ITEM_TAIL_PATTERNS) {
        const m = rest.match(re);
        if (m) {
          itemParts.unshift(m[0].trim());
          rest = rest.slice(0, m.index).trim();
          matched = true;
          break;
        }
      }
      if (!matched) break;
    }

    const itemLabel = itemParts.join(" · ").trim();
    return {
      productTitle: rest,
      itemLabel,
      variantTail: itemLabel,
    };
  }

  function packSortKey(label) {
    const c = String(label).match(/C\/(\d+)/i);
    if (c) return parseInt(c[1], 10);
    const lp = String(label).match(/L(\d+)P(\d+)/i);
    if (lp) return parseInt(lp[1], 10) * parseInt(lp[2], 10);
    const ml = String(label).match(/(\d+)\s*ML/i);
    if (ml) return parseInt(ml[1], 10);
    return 99999;
  }

  function variantLabelForRow(row) {
    const { itemLabel, variantTail } = splitFlatSkuName(row.nome || "");
    if (itemLabel) return itemLabel;
    if (typeof ProductCardPreview !== "undefined") {
      const pack = ProductCardPreview.extractPack(row.nome || "");
      if (pack) return pack;
    }
    if (variantTail) return variantTail;
    const codigo = String(row.codigo_produto ?? row.sku ?? "").trim();
    if (codigo) return `#${codigo}`;
    const ean = String(row.ean ?? "").replace(/\D/g, "");
    return ean.slice(-4) || "—";
  }

  function siblingDedupeKey(row) {
    const ean = String(row.ean ?? "").trim();
    if (ean) return `ean:${ean}`;
    const codigo = String(row.codigo_produto ?? row.sku ?? "").trim();
    if (codigo) return `codigo:${codigo}`;
    return `nome:${String(row.nome ?? "").trim().toLowerCase()}`;
  }

  /** Taxonomy exports may repeat the same SKU; collapses before variant pills. */
  function dedupeSiblings(siblings) {
    const seen = new Set();
    const out = [];
    for (const row of siblings) {
      const key = siblingDedupeKey(row);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(row);
    }
    return out;
  }

  function buildVariantLabels(siblings) {
    const labels = siblings.map((r) => variantLabelForRow(r));
    const used = new Map();
    return labels.map((label, i) => {
      const count = (used.get(label) || 0) + 1;
      used.set(label, count);
      if (count === 1) return label;
      const row = siblings[i];
      const suffix =
        String(row.codigo_produto ?? row.sku ?? "").trim() ||
        String(row.ean ?? "").replace(/\D/g, "").slice(-4) ||
        String(count);
      return `${label} · ${suffix}`;
    });
  }

  function groupKey(row) {
    const { productTitle } = splitFlatSkuName(row.nome || "");
    const marca = String(row.marca ?? "")
      .trim()
      .toLowerCase();
    const fornecedor = String(row.fornecedor ?? "")
      .trim()
      .toLowerCase();
    return `${productTitle.toLowerCase()}|${marca}|${fornecedor}`;
  }

  function sortSiblings(a, b) {
    const ka = packSortKey(variantLabelForRow(a));
    const kb = packSortKey(variantLabelForRow(b));
    if (ka !== kb) return ka - kb;
    return String(a.nome).localeCompare(String(b.nome), "pt");
  }

  /** @type {WeakMap<Array<Record<string, string>>, Map<string, Array<Record<string, string>>>>} */
  const catalogGroupIndexCache = new WeakMap();

  /**
   * @param {Array<Record<string, string>>} rows
   * @returns {Map<string, Array<Record<string, string>>>}
   */
  function buildGroupIndex(rows) {
    const index = new Map();
    for (const row of rows) {
      const key = groupKey(row);
      let bucket = index.get(key);
      if (!bucket) {
        bucket = [];
        index.set(key, bucket);
      }
      bucket.push(row);
    }
    for (const bucket of index.values()) {
      bucket.sort(sortSiblings);
    }
    return index;
  }

  /**
   * @param {Array<Record<string, string>>} catalog
   */
  function getCatalogGroupIndex(catalog) {
    let index = catalogGroupIndexCache.get(catalog);
    if (!index) {
      index = buildGroupIndex(catalog);
      catalogGroupIndexCache.set(catalog, index);
    }
    return index;
  }

  /**
   * @param {string} key
   * @param {Array<Record<string, string>>} siblings
   */
  function groupFromSiblings(key, siblings) {
    const list = dedupeSiblings(siblings.length ? siblings : []);
    const { productTitle } = splitFlatSkuName(list[0]?.nome || "");
    let variantLabels = null;
    if (list.length > 1) {
      const labels = buildVariantLabels(list);
      const unique = new Set(labels);
      if (unique.size >= 2) variantLabels = labels;
    }
    return {
      key,
      productTitle,
      siblings: list,
      variantLabels,
      primary: list[0],
    };
  }

  /**
   * @param {Record<string, string>} anchorRow
   * @param {Array<Record<string, string>>} catalog
   */
  function buildGroup(anchorRow, catalog) {
    const key = groupKey(anchorRow);
    const index = getCatalogGroupIndex(catalog);
    const siblings = index.get(key) || [anchorRow];
    return groupFromSiblings(key, siblings);
  }

  /**
   * @param {Array<Record<string, string>>} rows
   */
  function buildAllGroups(rows) {
    const index = getCatalogGroupIndex(rows);
    const groups = [];
    for (const [key, siblings] of index) {
      groups.push(groupFromSiblings(key, siblings));
    }
    return groups;
  }

  /**
   * @param {Array<Record<string, string>>} catalog
   * @param {number} limit
   * @param {(row: Record<string, string>) => boolean} rowReady
   */
  function pickShowcaseGroups(catalog, limit = 16, rowReady = () => true) {
    const readyRows = catalog.filter((r) => rowReady(r));
    const all = buildAllGroups(readyRows);
    all.sort((a, b) => {
      const diff = b.siblings.length - a.siblings.length;
      if (diff !== 0) return diff;
      return String(a.productTitle).localeCompare(String(b.productTitle), "pt");
    });

    const picked = [];
    const seenPrefix = new Set();

    for (const group of all) {
      if (!rowReady(group.primary)) continue;
      if (group.siblings.length < 2) {
        const prefix = group.productTitle.split(" ").slice(0, 2).join(" ").toLowerCase();
        if (seenPrefix.has(prefix) && picked.length >= Math.max(4, limit / 2)) continue;
        seenPrefix.add(prefix);
      }
      picked.push(group);
      if (picked.length >= limit) break;
    }

    if (picked.length < limit) {
      const pickedKeys = new Set(picked.map((g) => g.key));
      for (const group of all) {
        if (picked.length >= limit) break;
        if (pickedKeys.has(group.key)) continue;
        if (!rowReady(group.primary)) continue;
        picked.push(group);
        pickedKeys.add(group.key);
      }
    }

    return picked;
  }

  /**
   * @param {Array<Record<string, string>>} catalog
   * @param {string} query
   * @param {number} maxGroups
   */
  function searchGroups(catalog, query, maxGroups = 30) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const index = getCatalogGroupIndex(catalog);
    const matchedKeys = new Set();
    for (const row of catalog) {
      const hay = [row.nome, row.ean, row.marca, row.categoria, row.fornecedor]
        .join(" ")
        .toLowerCase();
      if (hay.includes(q)) matchedKeys.add(groupKey(row));
    }
    const out = [];
    for (const key of matchedKeys) {
      if (out.length >= maxGroups) break;
      const siblings = index.get(key);
      if (siblings?.length) out.push(groupFromSiblings(key, siblings));
    }
    return out;
  }

  function ensureShowcaseGroupsHaveTasks(groups, catalog, minTasks = 2, rowReady = () => true) {
    const primaries = groups.map((g) => g.primary);
    const adjusted = ProductCardIcons.ensureShowcaseHasTasks(
      primaries,
      catalog,
      minTasks,
      rowReady,
    );
    const byPrimary = new Map(groups.map((g) => [g.primary, g]));
    return adjusted.map((row) => {
      const found = byPrimary.get(row);
      if (found) return found;
      return buildGroup(row, catalog);
    });
  }

  return {
    splitFlatSkuName,
    groupKey,
    variantLabelForRow,
    buildGroup,
    buildAllGroups,
    pickShowcaseGroups,
    searchGroups,
    ensureShowcaseGroupsHaveTasks,
  };
})();
