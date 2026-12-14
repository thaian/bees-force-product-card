/**
 * Vila Nova — illustrative B2B-ish prices from category + pack heuristics.
 * Calibrated against public atacado references (e.g. Atacadão, shoe distributors);
 * vilanova.com.br list prices behind CNPJ login — not scraped here.
 */
const VariantShellPricing = (() => {
  /** Typical distributor line price (BRL) for one salable pack/unit in this category. */
  const CATEGORY_BASE_BRL = {
    "Menstrual Products": 5.2,
    "Deodorants & Antiperspirants": 8.2,
    "Soaps & Shower Gels": 3.1,
    "Biscuits & Cookies": 4.6,
    Wine: 32.0,
    Diapers: 54.0,
    "Hair Coloring": 21.0,
    "Fabric Softeners": 15.5,
    Chocolate: 6.2,
    Pasta: 5.0,
    "Nail Care": 7.2,
    Whisky: 98.0,
    Toothpaste: 7.5,
    Mouthwash: 13.5,
    Vodka: 42.0,
    Beer: 3.2,
    "Sandals & Slippers": 21.5,
    _default: 9.9,
  };

  const BRAND_MULT = {
    Always: 1.12,
    Havaianas: 1.18,
    Dove: 1.06,
    Rexona: 1.05,
    "Johnnie Walker": 1.25,
    Jack: 1.15,
    Absolut: 1.12,
    Nivea: 1.04,
    Oral: 1.05,
    Colgate: 1.04,
    Pampers: 1.1,
    Huggies: 1.08,
  };

  function formatBrl(amount) {
    const n = Math.max(0.49, amount);
    return `R$ ${n.toFixed(2).replace(".", ",")}`;
  }

  function seedJitter(ean, codigo) {
    const digits = `${ean || ""}${codigo || ""}`.replace(/\D/g, "");
    const seed = parseInt(digits.slice(-5), 10) || 1234;
    return 0.94 + (seed % 13) / 100;
  }

  function extractCodigo(nome) {
    const m = String(nome || "").match(/Cód\.:\s*(\d+)/i);
    return m ? m[1] : "";
  }

  function brandMultiplier(marca) {
    const m = String(marca || "").trim();
    if (!m) return 1;
    for (const [key, mult] of Object.entries(BRAND_MULT)) {
      if (m.toLowerCase().includes(key.toLowerCase())) return mult;
    }
    return 1;
  }

  function inferPack(nome) {
    const name = String(nome || "");
    const upper = name.toUpperCase();

    if (/EXPOSITOR|EXPOSITÓR/i.test(name)) {
      return { packUnits: 1, kind: "expositor", pairCapacity: null };
    }

    const levePague = /\bL(\d+)P(\d+)\b/i.exec(name);
    if (levePague) {
      return {
        packUnits: parseInt(levePague[1], 10),
        kind: "leve_pague",
        payUnits: parseInt(levePague[2], 10),
      };
    }

    const caixaPares = name.match(/(?:Caixa|CX).*?(\d+)\s*Pares/i);
    if (caixaPares) {
      return { packUnits: parseInt(caixaPares[1], 10), kind: "case_pairs" };
    }

    const paresOnly = name.match(/\((\d+)\s*Pares\)/i);
    if (paresOnly) {
      return { packUnits: parseInt(paresOnly[1], 10), kind: "pairs" };
    }

    const un = name.match(/\b(\d+)\s*un(?:idades?)?\b/i) || name.match(/\b(\d+)un\b/i);
    if (un) {
      return { packUnits: parseInt(un[1], 10), kind: "pack" };
    }

    const caseSlash = name.match(/\bC\/(\d+)\b/i) || name.match(/\bCX\/(\d+)\b/i);
    if (caseSlash) {
      return { packUnits: parseInt(caseSlash[1], 10), kind: "case" };
    }

    const ml = name.match(/\b(\d+(?:[.,]\d+)?)\s*ML\b/i);
    if (ml && upper.includes("VINHO")) {
      return { packUnits: 1, kind: "bottle", volumeMl: parseFloat(ml[1].replace(",", ".")) };
    }

    return { packUnits: 1, kind: "unit" };
  }

  function volumeFactor(nome, classLeaf) {
    const ml = nome.match(/\b(\d+(?:[.,]\d+)?)\s*ML\b/i);
    if (!ml) return 1;
    const v = parseFloat(ml[1].replace(",", "."));
    if (classLeaf === "Wine" || classLeaf === "Whisky" || classLeaf === "Vodka") {
      return Math.min(2.8, Math.max(0.65, v / 750));
    }
    if (classLeaf === "Mouthwash" || classLeaf === "Deodorants & Antiperspirants") {
      return Math.min(1.6, Math.max(0.75, v / 150));
    }
    if (classLeaf === "Fabric Softeners") {
      return Math.min(2.2, Math.max(0.8, v / 2000));
    }
    return Math.min(1.8, Math.max(0.85, v / 500));
  }

  function weightFactor(nome, classLeaf) {
    const g = nome.match(/\b(\d+(?:[.,]\d+)?)\s*G\b/i);
    if (!g) return 1;
    const w = parseFloat(g[1].replace(",", "."));
    if (classLeaf === "Pasta" || classLeaf === "Biscuits & Cookies" || classLeaf === "Chocolate") {
      return Math.min(2.5, Math.max(0.7, w / 500));
    }
    if (classLeaf === "Soaps & Shower Gels") {
      return Math.min(1.8, Math.max(0.8, w / 90));
    }
    return Math.min(1.6, Math.max(0.85, w / 400));
  }

  function estimate(row) {
    const leaf = (row.class_leaf || row.categoria || "").trim();
    const nome = row.nome || "";
    const base = CATEGORY_BASE_BRL[leaf] ?? CATEGORY_BASE_BRL._default;
    const pack = inferPack(nome);
    const jitter = seedJitter(row.ean, extractCodigo(nome));
    const brand = brandMultiplier(row.marca);
    const vol = volumeFactor(nome, leaf);
    const weight = weightFactor(nome, leaf);

    let total = base * brand * vol * weight * jitter;

    if (pack.kind === "expositor") {
      total = 1290 * brand * jitter;
      pack.packUnits = 1;
    } else if (pack.kind === "leve_pague" && pack.payUnits) {
      const ratio = pack.packUnits / pack.payUnits;
      total *= Math.max(1, ratio) * 0.88;
    } else if (pack.kind === "case_pairs" || pack.kind === "pairs") {
      total *= Math.max(1, pack.packUnits);
    } else if (pack.kind === "case") {
      total *= Math.max(1, pack.packUnits) * 0.92;
    } else if (pack.kind === "pack") {
      if (leaf === "Menstrual Products" && pack.packUnits >= 16) {
        total *= (pack.packUnits / 8) * 0.82;
      } else if (leaf === "Diapers") {
        total *= Math.min(2.2, pack.packUnits / 24) * (pack.packUnits / 12);
      } else {
        total *= Math.max(1, pack.packUnits / (leaf === "Menstrual Products" ? 8 : 1));
      }
    }

    total = Math.min(4999, Math.max(1.49, total));

    const packUnits =
      pack.kind === "case_pairs" || pack.kind === "pairs"
        ? pack.packUnits
        : pack.kind === "case"
          ? pack.packUnits
          : pack.kind === "pack"
            ? Math.max(1, pack.packUnits)
            : 1;

    const lang =
      typeof ProductCardI18n !== "undefined" && ProductCardI18n.getLang() === "pt" ? "pt" : "en";
    const perUnit = total / Math.max(1, packUnits);
    const suffix = lang === "pt" ? "unidade" : "unit";

    return {
      total: formatBrl(total),
      unit: `${formatBrl(perUnit)}/${suffix}`,
      _meta: { packUnits, leaf, kind: pack.kind },
    };
  }

  return { estimate, formatBrl, CATEGORY_BASE_BRL };
})();