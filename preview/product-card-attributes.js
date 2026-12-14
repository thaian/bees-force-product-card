/**
 * Dynamic attributes for static preview — mirrors
 * specs-details/pilot-class-attribute-mapping.md + D008 fallback
 * (product-card-attribute-mapping.md § Attribute configuration rules).
 */
const ProductCardAttributes = (() => {
  const PILOT = {
    beer: {
      labels: ["Container Type", "Pack of", "Beer Style"],
      build: buildBeerAttrs,
    },
    coffee: {
      labels: ["Coffee Type", "Packaging Type", "Pack Size"],
      build: buildCoffeeAttrs,
    },
    food: {
      labels: ["Bean Type", "Packaging Type", "Pack Size"],
      build: buildFoodAttrs,
    },
    personal_care: {
      labels: ["Product Type", "Product Volume", "Fragrance"],
      build: buildPersonalCareAttrs,
    },
    pharmacy: {
      labels: ["Features", "Product Volume", "Age Group"],
      build: buildPharmacyAttrs,
    },
    fallback: {
      labels: ["Packaging", "Volume", "Units per pack"],
      build: buildFallbackAttrs,
    },
  };

  function detectPilotClass(row) {
    const name = (row.nome || "").toUpperCase();
    const cat = (row.categoria || "").toUpperCase();
    const brand = (row.marca || "").toUpperCase();
    const blob = `${name} ${cat} ${brand}`;

    if (/\b(CERVEJA|CHOPP|BEER|PILSEN|LAGER|LONG\s*NECK)\b/.test(blob)) return "beer";
    if (/\b(CAFE|CAFÉ|CAPPUCCINO|NESCAFE|SOLUVEL|SOLÚVEL)\b/.test(blob) && !/\bCOLORA|ESM\b/.test(name)) {
      return "coffee";
    }
    if (cat.includes("FIRST AID") || /\b(ENGOB|ANTISSEPT|HIDRATAÇÃO ORAL)\b/.test(blob)) return "pharmacy";
    if (/\b(BISCOITO|BOLO|FEIJAO|FEIJÃO|ENLATAD)\b/.test(blob) || cat.includes("BISCOITO")) return "food";
    if (
      /\b(ABS|DESODORANT|SHAMPOO|CONDICION|AMACIANT|COLORA|ESM |SABONET|CREME|HYDRAT|KARINA|ASSIM|ESMALTE|ESCOVA)\b/.test(
        blob,
      ) ||
      cat.includes("ABS") ||
      cat.includes("DESODORANT") ||
      cat.includes("COLORA") ||
      cat.includes("ASSIM") ||
      cat.includes("FLORA PC")
    ) {
      return "personal_care";
    }
    return "fallback";
  }

  function extractVolume(name) {
    const patterns = [
      /\b(\d+(?:[.,]\d+)?)\s*LT\b/i,
      /\b(\d+(?:[.,]\d+)?)\s*L\b/i,
      /\b(\d+(?:[.,]\d+)?)\s*ML\b/i,
      /\b(\d+(?:[.,]\d+)?)\s*KG\b/i,
      /\b(\d+(?:[.,]\d+)?)\s*GR\b/i,
      /\b(\d+(?:[.,]\d+)?)\s*G\b/i,
    ];
    for (const re of patterns) {
      const m = name.match(re);
      if (m) {
        const num = m[1].replace(",", ".");
        const unit = m[0].replace(/[\d.,\s]/g, "").toUpperCase();
        if (unit === "ML") return `${num} ml`;
        if (unit === "LT") return `${num} L`;
        if (unit === "L") return `${num} L`;
        if (unit === "KG") return `${num} kg`;
        if (unit === "GR" || unit === "G") return `${num} g`;
        return m[0].trim();
      }
    }
    return "";
  }

  /**
   * N×M pack grids in product titles (e.g. 10X75G, 15X8,5G) → count + per-unit volume.
   * @returns {{ count: string, volume: string } | null}
   */
  function parsePackGridFromName(name) {
    const raw = String(name || "");
    const withUnit = raw.match(/\b(\d+)\s*[xX×]\s*(\d+(?:[.,]\d+)?)\s*(ML|G|GR|KG|L)\b/i);
    if (withUnit) {
      const count = withUnit[1];
      const num = withUnit[2].replace(",", ".");
      const unit = withUnit[3].toUpperCase();
      let volume = "";
      if (unit === "ML") volume = `${num} ml`;
      else if (unit === "L") volume = `${num} L`;
      else if (unit === "G" || unit === "GR") volume = `${num} g`;
      else if (unit === "KG") volume = `${num} kg`;
      return { count, volume };
    }
    const bare = raw.match(/\b(\d+)\s*[xX×]\s*(\d+(?:[.,]\d+)?)\b/i);
    if (bare) {
      const count = bare[1];
      const num = bare[2].replace(",", ".");
      const guessG = /\bCHOCOLATE|BISCOITO|BALA|SNACK|GULO|DOCES\b/i.test(raw);
      const volume = guessG ? `${num} g` : num;
      return { count, volume };
    }
    return null;
  }

  function isPackQuantityLabel(label) {
    const key = normalizeVariantLabel(label);
    return (
      key === "set of" ||
      key === "pack size" ||
      key === "pack of" ||
      key.includes("pack of") ||
      key === "units per pack"
    );
  }

  function isUnitVolumeLabel(label) {
    const key = normalizeVariantLabel(label);
    return (
      key.includes("single serving") ||
      key === "product volume" ||
      key === "volume" ||
      key === "serving size"
    );
  }

  function packGridValueForLabel(label, name) {
    const grid = parsePackGridFromName(name);
    if (!grid) return "";
    if (isPackQuantityLabel(label)) return grid.count;
    if (isUnitVolumeLabel(label)) return grid.volume;
    return "";
  }

  function splitCombinedGridValue(value, label, name) {
    const text = String(value ?? "").trim();
    const m = text.match(/^(\d+)\s*×\s*(\d+(?:[.,]\d+)?)$/);
    if (!m) return value;
    const grid =
      parsePackGridFromName(name) || {
        count: m[1],
        volume: /\bCHOCOLATE|BISCOITO|BALA|GULO\b/i.test(name || "")
          ? `${m[2].replace(",", ".")} g`
          : m[2].replace(",", "."),
      };
    if (isPackQuantityLabel(label)) return grid.count;
    if (isUnitVolumeLabel(label)) return grid.volume;
    return value;
  }

  function applyPackGridToCells(cells, row) {
    const name = row?.nome || "";
    return (cells ?? []).map((cell) => {
      const fromName = packGridValueForLabel(cell.label, name);
      if (!isMissingAttrValue(fromName)) return { ...cell, value: fromName };
      return { ...cell, value: splitCombinedGridValue(cell.value, cell.label, name) };
    });
  }

  function extractPackOf(name) {
    const patterns = [
      /\bL(\d+)P(\d+)\b/i,
      /\bC\/(\d+)\b/i,
      /\b(\d+)\s*UN(?:IDADES)?\b/i,
    ];
    const grid = parsePackGridFromName(name);
    if (grid) return grid.count;
    const m0 = name.match(patterns[0]);
    // L16P15 = Leve 16, pague 15 — show pack unit count (16), not a grid.
    if (m0) return String(m0[1]);
    const lv = name.match(/\bLV\s*(\d+)\b/i);
    if (lv) return lv[1];
    const sacos = name.match(/\b(\d+)\s*SACOS?\b/i);
    if (sacos) return sacos[1];
    const caixa = name.match(/\bC\/\s*(\d+)\b/i);
    if (caixa) return caixa[1];
    const comUnd = name.match(/\bCOM\s+(\d+)\s*UND(?:IDADES)?\b/i);
    if (comUnd) return comUnd[1];
    const lvpg = name.match(/\bLV\s*(\d+)\s*PG\s*(\d+)/i);
    if (lvpg) return lvpg[1];
    const m1 = name.match(patterns[1]);
    if (m1) return `Pack of ${m1[1]}`;
    const m2 = name.match(patterns[2]);
    if (m2) return `${m2[1]} units`;
    return "";
  }

  function extractContainerType(name, cat = "") {
    const n = name.toUpperCase();
    const c = cat.toUpperCase();
    if (/\b(AERO|SPRAY)\b/.test(n) || c.includes("AEROSOL")) return "Aerosol";
    if (/\bLT\b|\bGARRAFA\b|\bPET\b/.test(n)) return "Bottle";
    if (/\bLATA\b|\bCAN\b/.test(n)) return "Can";
    if (/\bBARRA\b/.test(n) || c.includes("SABÃO BARRA")) return "Bar";
    if (/\bSACHE\b|\bSACHÊ\b/.test(n)) return "Sachet";
    if (/\bCONCENTR\b/.test(n)) return "Concentrate";
    if (/\bREFIL\b/.test(n)) return "Refill";
    if (/\bESM\b|ESMALTE/.test(n)) return "Bottle";
    return "";
  }

  function extractFragranceOrVariant(name) {
    const n = name.toUpperCase();
    const size = n.match(/\b(MINI|MIN|MEDIO|MÉDIO|MED|SUPER|SUPE|GIGA)\b/);
    if (size) {
      const map = { MIN: "Mini", MINI: "Mini", MED: "Medio", MEDIO: "Medio", MÉDIO: "Medio", SUPER: "Super", SUPE: "Super", GIGA: "Giga" };
      return map[size[1]] || titleCase(size[1]);
    }
    const scent = n.match(
      /\b(AZUL|ROSA|ROXO|LAVANDA|FLORAL|COCO|MENTA|CITRUS|MARINE|CLASSIC|OBSCURO|CLARO|SUAVE)\b/,
    );
    if (scent) return titleCase(scent[1]);
    return "";
  }

  function isMeatTenderizerName(name) {
    return /\bAMACIANTE\s+DE\s+CARNE\b/i.test(String(name || ""));
  }

  function isFabricSoftenerRow(row) {
    const name = row?.nome || "";
    if (isMeatTenderizerName(name)) return false;
    if (/\b(AMACIANTE|AMAC\.)\b/i.test(name)) return true;
    if (/\bDOWNY\b/i.test(name) && !/\bDETERGENTE\b/i.test(name)) return true;
    const leaf = (row?.class_leaf || "").toLowerCase();
    const path = (row?.class_path || "").toLowerCase();
    return /fabric\s*softener|softener/.test(leaf) || /fabric\s*softener/.test(path);
  }

  /** Donizete titles: glued 500ML, 2000ML/800ML, LV2000ML PG1800ML, 15LT. */
  function extractFabricSoftenerVolume(name) {
    const raw = String(name || "");
    const dual = raw.match(/\b(\d+(?:[.,]\d+)?)\s*ML\s*\/\s*(\d+(?:[.,]\d+)?)\s*ML\b/i);
    if (dual) return `${dual[1].replace(",", ".")} ml`;
    const glued = raw.match(/(\d+(?:[.,]\d+)?)ML(?![A-Za-z])/i);
    if (glued) return `${glued[1].replace(",", ".")} ml`;
    const lvMl = raw.match(/\bLV\s*(\d+(?:[.,]\d+)?)\s*ML\b/i);
    if (lvMl) return `${lvMl[1].replace(",", ".")} ml`;
    const lt = raw.match(/\b(\d+(?:[.,]\d+)?)\s*LT\b/i);
    if (lt) return `${lt[1].replace(",", ".")} L`;
    return firstNonEmpty(extractVolume(raw), "");
  }

  function looksLikeVolumeToken(value) {
    return /^\d+(?:[.,]\d+)?\s*(ml|l|lt|kg|g|gr)$/i.test(String(value || "").trim());
  }

  function stripTrailingPackFromScentText(text) {
    return String(text || "")
      .replace(/\s+\d[\d.,]*\s*(?:ML|LT|KG|G|L)(?:\/\d[\d.,]*\s*(?:ML|LT|L))?/gi, "")
      .replace(/(\D)\d[\d.,]*\s*(?:ML|LT|KG|G|L)\b/gi, "$1")
      .replace(/\s+REFIL\s*$/i, "")
      .trim();
  }

  /** Amaciante — inspiração/linha (Brisa da primavera, Colinho da vovó), not product type. */
  function extractFabricSoftenerFragranceType(name) {
    const raw = String(name || "").trim();
    if (!isFabricSoftenerRow({ nome: raw }) || isMeatTenderizerName(raw)) return "";

    let work = raw
      .replace(/^\*+\s*/, "")
      .replace(/^RT\s+/i, "")
      .replace(/^AMAC\.\s*/i, "")
      .replace(/^AMACIANTE\s+(DE\s+ROUPAS\s+)?/i, "")
      .replace(/^BABY\s+SOFT(\s+CARE)?\s+/i, "")
      .replace(/^RUTH\s+CARE\s+BABY\s+/i, "")
      .replace(/^AZUL\s+LEDA\s+/i, "")
      .replace(/^DOWNY\s+/i, "")
      .replace(/^URCA\s*/i, "")
      .replace(/\bLV\s*\d+(?:[.,]\d+)?\s*ML\b/gi, " ")
      .replace(/\bPG\s*\d+(?:[.,]\d+)?\s*ML\b/gi, " ")
      .trim();

    work = stripTrailingPackFromScentText(work);
    work = work.replace(/^(CONCENTRADO|REFIL)\s+/gi, "").trim();
    work = stripTrailingPackFromScentText(work);
    const phrasePatterns = [
      /\b(BRISA\s+DA\s+PRIMAVERA)\b/i,
      /\b(BRISA\s+DA\s+PRAIA)\b/i,
      /\b(BRISA\s+AZUL)\b/i,
      /\b(PAIX[AÃ]O\s+SEDUTORA)\b/i,
      /\b(FLORAL\s+BOUQUET)\b/i,
      /\b(FLORAL\s+ROSA)\b/i,
      /\b(TERNURA\s+BABY(?:\s+(?:BRANCO\s+COCO|COCO\s+BRANCO))?)\b/i,
      /\b(COLINHO\s+DA\s+VOV[OÓA])\b/i,
      /\b(DOCES\s+SONHOS)\b/i,
      /\b(TOQUE\s+DE\s+CARINHO)\b/i,
      /\b(TOQUE\s+DE\s+CUIDADO)\b/i,
      /\b(TOQUE\s+DE\s+MACIEZ)\b/i,
      /\b(TOQUE\s+SEDUTOR)\b/i,
      /\b(TOQUE\s+ENVOLVENTE)\b/i,
      /\b(CARINHO\s+E\s+CUIDADO)\b/i,
      /\b(DESEJO\s+ENVOLVENTE)\b/i,
      /\b(PUREZA\s+E\s+DELICADEZA)\b/i,
      /\b(HERBAL\s+NATURAL\s+INSPIRACAO)\b/i,
      /\b(INFINITY\s+CARE)\b/i,
      /\b(LAVANDA\s+E\s+AMENDOAS)\b/i,
      /\b(LAVANDA\s+LIL[AÁ]S)\b/i,
      /\b(INSPIRACAO)\b/i,
      /\b(PUREZA)\b/i,
      /\b(DESEJO)\b/i,
      /\b(CARINHO)\b/i,
      /\b(LAVANDA)\b/i,
      /\b(BRISA\s+DE\s+VER[AÃ]O)\b/i,
      /\b(LIRIOS\s+DO\s+CAMPO)\b/i,
    ];

    for (const re of phrasePatterns) {
      const m = work.match(re);
      if (m) return phraseTitleCase(m[1]);
    }

    let tail = stripTrailingPackFromScentText(work);
    tail = tail
      .replace(/\s+(AZUL|VERMELHO|ROSA|LIL[AÁ]S|BRANCO|COCO)\s*$/i, "")
      .replace(/\b\d+(?:[.,]\d+)?\s*(?:ML|LT|L|KG|G)\b/gi, " ")
      .replace(/\s+LT\s*$/i, "")
      .trim();
    if (tail && looksLikeVolumeToken(tail)) return "";
    if (tail && !/^(CARE|BABY|SOFT|URCA|DOWNY|TOQUE)$/i.test(tail)) {
      return phraseTitleCase(tail);
    }
    if (/\bTOQUE\b/i.test(raw)) return "Toque";
    return "";
  }

  function ensureFabricSoftenerMinimumAttrs(cells, row) {
    if (!isFabricSoftenerRow(row)) return cells ?? [];
    const hasValue = (cells ?? []).some((c) => c && !isMissingAttrValue(c.value));
    if (hasValue) return cells;
    const name = row.nome || "";
    const candidates = [
      { label: "Product Volume", value: extractFabricSoftenerVolume(name) },
      { label: "Fragrance Type", value: extractFabricSoftenerFragranceType(name) },
      { label: "Pack of", value: extractPackOf(name) },
    ];
    const filled = filterVisibleAttrs(candidates.filter((c) => !isMissingAttrValue(c.value)));
    if (filled.length) return filled.slice(0, 3);
    return [{ label: "Product Type", value: "Fabric softener" }];
  }

  function isCigaretteRow(row) {
    const leaf = (row?.class_leaf || "").trim().toLowerCase();
    const name = (row?.nome || "").toUpperCase();
    return leaf === "cigarettes" || /\bCIGARRO\b/.test(name);
  }

  function isBatteryRow(row) {
    const leaf = (row?.class_leaf || "").trim().toLowerCase();
    const name = (row?.nome || "").toUpperCase();
    return leaf === "batteries" || /\b(PILHA|BATERIA)\b/.test(name);
  }

  function extractBatteryType(name) {
    const n = String(name || "").toUpperCase();
    if (/\b9\s*V\b|\b6LR61\b/.test(n)) return "9V";
    if (/\bAAA\b|\bPALITO\b/.test(n)) return "AAA";
    if (/\bAA\b|\bPEQUENA\b/.test(n)) return "AA";
    if (/\bCR20(16|25|32)\b/.test(n)) return "Coin cell";
    if (/\bLR44\b|\bV13GA\b/.test(n)) return "LR44";
    if (/\bV23GA\b/.test(n)) return "V23GA";
    if (/\bAUDITIVA\b|\b312\b|\b675\b|\b10\b|\b13\b/.test(n) && /\bPILHA\b/.test(n)) {
      return "Hearing aid";
    }
    if (/\bALCALINA\b/.test(n)) return "Alkaline";
    if (/\bLITHIUM\b/.test(n)) return "Lithium";
    if (/\bZINCO\b/.test(n)) return "Zinc";
    const size = n.match(/\b(?:PILHA\s+)?([CD])\s+(?:ZINCO|ALCALINA)/);
    if (size) return size[1];
    if (/\bPILHA\s+D\b/.test(n)) return "D";
    if (/\bPILHA\s+C\b/.test(n)) return "C";
    return "";
  }

  function extractBatteryVoltage(name) {
    const n = String(name || "").toUpperCase();
    const m = n.match(/\b(\d+(?:[.,]\d+)?)\s*V\b/);
    if (m) return `${m[1].replace(",", ".")} V`;
    if (/\b9\s*V\b|\b6LR61\b/.test(n)) return "9 V";
    if (/\b12\s*V\b/.test(n)) return "12 V";
    return "";
  }

  function defaultVariantLabelsForRow(row) {
    const leaf = (row?.class_leaf || "").trim().toLowerCase();
    const defaults = {
      batteries: ["Pack of", "Battery Type", "Voltage"],
      cigarettes: ["Pack Size"],
      diapers: ["Size", "Pack Size"],
      "lamps & lamp shades": ["Style", "Color"],
      "laundry detergents": ["Product Volume", "Pack of", "Fragrance Type"],
      toothpaste: ["Product Volume", "Pack of", "Flavor"],
    };
    if (defaults[leaf]) return defaults[leaf];
    return ["Product Volume", "Pack of", "Pack Size", "Size"];
  }

  function classLeafFallbackProductType(row) {
    const leaf = (row?.class_leaf || "").trim();
    if (!leaf) return "";
    return titleCase(leaf.replace(/\s*&\s*/g, " and "));
  }

  /** At least one visible variant attribute for every catalog row (Donizete / Vila Nova previews). */
  function ensureMinimumVariantAttrs(cells, row) {
    const current = cells ?? [];
    if (current.some((c) => c && !isMissingAttrValue(c.value))) return current;

    if (isFabricSoftenerRow(row)) {
      return ensureFabricSoftenerMinimumAttrs(current, row);
    }

    const taxonomyLabels = parseTaxonomyVariantLabels(row).slice(0, 3);
    const tryLabels = taxonomyLabels.length ? taxonomyLabels : defaultVariantLabelsForRow(row);
    const built = tryLabels.map((label) => ({
      label,
      value: extractAttrValueForLabel(label, row),
    }));
    let visible = filterVisibleAttrs(applyPackGridToCells(built, row));
    let resolved = filterVisibleAttrs(
      filterCellsToTaxonomyVariantLevel(resolveDuplicateVariantAttrs(visible, row), row),
    );
    resolved = enrichDiaperVariantCells(applyPackGridToCells(resolved, row), row);
    if (resolved.some((c) => !isMissingAttrValue(c.value))) {
      return resolved.slice(0, 3);
    }

    const genericLabels = [
      "Product Volume",
      "Pack of",
      "Pack Size",
      "Size",
      "Battery Type",
      "Voltage",
      "Flavor",
      "Color",
      "Fragrance Type",
    ];
    for (const label of genericLabels) {
      const value = extractAttrValueForLabel(label, row);
      if (!isMissingAttrValue(value)) {
        return filterVisibleAttrs([{ label, value }]);
      }
    }

    const productType = firstNonEmpty(
      extractProductType(row.nome || "", row.categoria || row.class_leaf || ""),
      classLeafFallbackProductType(row),
      "Product",
    );
    return [{ label: "Product Type", value: productType }];
  }

  function extractCoffeeType(name) {
    const n = name.toUpperCase();
    if (/\bSOLUVEL|SOLÚVEL|INSTANT\b/.test(n)) return "Instant coffee";
    if (/\bMOIDO|MOÍDO|GROUND\b/.test(n)) return "Ground";
    if (/\bGRAOS|GRÃOS|BEANS\b/.test(n)) return "Whole bean";
    if (/\bCAPPUCCINO\b/.test(n)) return "Cappuccino";
    return "";
  }

  function extractProductType(name, cat) {
    const n = name.toUpperCase();
    const c = (cat || "").toUpperCase();
    if (c.includes("ABS") || /\bABS\b/.test(n)) return "Absorbent";
    if (c.includes("DESODORANT") || /\bDES\b/.test(n)) return "Deodorant";
    if (/\bSH\b|SHAMPOO/.test(n)) return "Shampoo";
    if (/\bCOND\b|CONDICION/.test(n)) return "Conditioner";
    if (/\bAMAC\b|AMACIANT/.test(n) || c.includes("AMACIANT")) return "Fabric softener";
    if (c.includes("COLORA") || /\bTINT\b/.test(n)) return "Hair color";
    if (/\bESM\b/.test(n)) return "Nail polish";
    if (c && c !== "-") return titleCase(c.replace(/_/g, " ").slice(0, 24));
    return "";
  }

  function extractAgeGroup(name) {
    const n = name.toUpperCase();
    if (/\b(FILHOTE|PUPPY|KITTEN|GATINHO)\b/.test(n)) return "Puppy/Kitten";
    if (/\b(BABY|INFANTIL|BEBÊ)\b/.test(n)) return "Baby";
    if (/\bKIDS|INFANTIL\b/.test(n)) return "Child";
    if (/\bADULTO|ADULT\b/.test(n)) return "Adult";
    if (/\bSENIOR\b/.test(n)) return "Senior";
    return "";
  }

  function isPetFoodRow(row) {
    const leaf = String(row?.class_leaf || "").toLowerCase();
    const name = String(row?.nome || "").toLowerCase();
    return (
      leaf === "dog food" ||
      leaf === "cat food" ||
      /\b(pedigree|whiskas|dog chow|cat chow|dreamies|petisco|ração|racao|gatos|cães|caes)\b/.test(name)
    );
  }

  function isTrashBagRow(row) {
    const leaf = String(row?.class_leaf || "").toLowerCase();
    const name = String(row?.nome || "").toUpperCase();
    return leaf === "trash bags" || /\bSACO\s+PARA\s+LIXO\b/.test(name);
  }

  function isToiletPaperRow(row) {
    const leaf = String(row?.class_leaf || "").toLowerCase();
    const name = String(row?.nome || "").toLowerCase();
    return leaf === "toilet papers" || /\bpapel\s+higi[eê]nic/.test(name);
  }

  function extractPetFoodFlavor(name) {
    const n = String(name || "").toUpperCase();
    const map = [
      ["CARNE", "Beef"],
      ["FRANGO", "Chicken"],
      ["PEIXE", "Fish"],
      ["SALMÃO", "Salmon"],
      ["SALMAO", "Salmon"],
      ["CEREAIS", "Cereal"],
      ["MILHO", "Corn"],
      ["QUEIJO", "Cheese"],
      ["COCO", "Coconut"],
      ["MORANGO", "Strawberry"],
      ["LIMAO", "Lemon"],
      ["LIMAO", "Lemon"],
      ["PATÊ", "Pâté"],
      ["PATE", "Pâté"],
      ["CORDEIRO", "Lamb"],
      ["BACON", "Bacon"],
    ];
    for (const [token, label] of map) {
      if (n.includes(token)) return label;
    }
    return "";
  }

  function extractPetBreedSize(name) {
    const n = String(name || "").toUpperCase();
    if (/\b(RAÇA\s+GRANDE|RACA\s+GRANDE|GRANDE\s+PORTE)\b/.test(n)) return "Large breed";
    if (/\b(RAÇA\s+PEQUENA|RACA\s+PEQUENA|PEQUENO\s+PORTE)\b/.test(n)) return "Small breed";
    if (/\b(MINI|PEQUENO|SMALL)\b/.test(n)) return "Small";
    if (/\b(MEDIO|MÉDIO|MEDIUM)\b/.test(n)) return "Medium";
    if (/\b(GRANDE|LARGE|MAXI)\b/.test(n)) return "Large";
    return "";
  }

  function extractTrashBagLiters(name) {
    const raw = String(name || "");
    const lt = raw.match(/\b(\d+)\s*LT\b/i);
    if (lt) return `${lt[1]} L`;
    const litros = raw.match(/\b(\d+)\s*LITROS?\b/i);
    if (litros) return `${litros[1]} L`;
    return "";
  }

  function extractTrashBagStrength(name) {
    return firstNonEmpty(extractTrashBagLiters(name), "");
  }

  function extractToiletPaperSheets(name) {
    const raw = String(name || "");
    const grid = raw.match(/\b(\d+)\s*[xX×]\s*(\d+)\s*M\b/i);
    if (grid) return `${grid[1]} rolls × ${grid[2]} m`;
    const lv = raw.match(/\bLV\s*(\d+)/i);
    if (lv) return `${lv[1]} rolls`;
    return "";
  }

  function extractToiletPaperLayers(name) {
    const n = String(name || "").toUpperCase();
    if (/FOLHA\s+TRIPLA|TRIPLA/.test(n)) return "3-ply";
    if (/FOLHA\s+DUPLA|\bDUPLA\b/.test(n)) return "2-ply";
    if (/FOLHA\s+SIMPLES|\bSIMPLES\b/.test(n)) return "1-ply";
    const pg = name.match(/\bPG\s*(\d+)/i);
    if (pg) return `${pg[1]}-ply`;
    return "";
  }

  function titleCase(s) {
    return String(s)
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function phraseTitleCase(s) {
    return String(s)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => {
        const lower = word.toLocaleLowerCase("pt-BR");
        return lower.charAt(0).toLocaleUpperCase("pt-BR") + lower.slice(1);
      })
      .join(" ");
  }

  function firstNonEmpty(...vals) {
    for (const v of vals) {
      if (v && String(v).trim() && String(v).trim() !== "-") return String(v).trim();
    }
    return "";
  }

  function toCells(labels, values) {
    return labels.map((label, i) => ({
      label,
      value: firstNonEmpty(values[i]) || "—",
    }));
  }

  function buildBeerAttrs(row) {
    const name = row.nome || "";
    return toCells(PILOT.beer.labels, [
      firstNonEmpty(extractContainerType(name), "Bottle"),
      extractPackOf(name) || extractPackLegacy(name),
      firstNonEmpty(row.categoria, row.marca, "—"),
    ]);
  }

  function buildCoffeeAttrs(row) {
    const name = row.nome || "";
    return toCells(PILOT.coffee.labels, [
      extractCoffeeType(name) || row.categoria,
      extractContainerType(name, row.categoria) || "Jar",
      extractPackOf(name) || extractVolume(name),
    ]);
  }

  function buildFoodAttrs(row) {
    const name = row.nome || "";
    return toCells(PILOT.food.labels, [
      firstNonEmpty(row.categoria, row.marca) || titleCase(name.split(" ").slice(0, 2).join(" ")),
      extractContainerType(name, row.categoria) || "Pack",
      extractPackOf(name) || extractVolume(name),
    ]);
  }

  function buildPersonalCareAttrs(row) {
    const name = row.nome || "";
    return toCells(PILOT.personal_care.labels, [
      extractProductType(name, row.categoria),
      extractVolume(name) || extractPackOf(name),
      extractFragranceOrVariant(name) || firstNonEmpty(row.marca),
    ]);
  }

  function buildPharmacyAttrs(row) {
    const name = row.nome || "";
    return toCells(PILOT.pharmacy.labels, [
      firstNonEmpty(row.categoria, "First aid"),
      extractVolume(name),
      extractAgeGroup(name),
    ]);
  }

  function buildFallbackAttrs(row) {
    const name = row.nome || "";
    return toCells(PILOT.fallback.labels, [
      extractContainerType(name, row.categoria) || firstNonEmpty(row.categoria, "Unit"),
      extractVolume(name) || "—",
      extractPackOf(name) || "—",
    ]);
  }

  /** Legacy single “Pack” token from product-card.js */
  function extractPackLegacy(name) {
    const leve = name.match(/\bL(\d+)P(\d+)\b/i);
    if (leve) return leve[1];
    const lv = name.match(/\bLV\s*(\d+)\b/i);
    if (lv) return lv[1];
    const patterns = [
      /\b\d+\s*unidades?\b/i,
      /\bC\/(\d+)\b/i,
      /\b\d+\s*ml\b/i,
      /\b\d+\s*g\b/i,
    ];
    for (const re of patterns) {
      const m = name.match(re);
      if (!m) continue;
      if (m[1] != null && re.source.includes("C\\/")) return m[1];
      return m[0];
    }
    return "";
  }

  function isMissingAttrValue(value) {
    if (value == null) return true;
    const s = String(value).trim();
    return s === "" || s === "—" || s === "-" || s.toLowerCase() === "null";
  }

  function filterVisibleAttrs(attrs) {
    return (attrs ?? []).filter((a) => a && !isMissingAttrValue(a.value));
  }

  function buildDynamicAttributes(row) {
    const pilot = detectPilotClass(row);
    const spec = PILOT[pilot] || PILOT.fallback;
    return spec.build(row);
  }

  function normalizeVariantLabel(label) {
    return String(label || "").trim().toLowerCase();
  }

  /** Pipe-separated L-level labels from taxonomy (`attrs_variant_level`). */
  function parseTaxonomyVariantLabels(row) {
    const raw = row?.attrs_variant_level || "";
    return String(raw)
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function labelAllowedForRow(label, row) {
    const allowed = parseTaxonomyVariantLabels(row);
    if (!allowed.length) return true;
    const key = normalizeVariantLabel(label);
    return allowed.some((a) => normalizeVariantLabel(a) === key);
  }

  function filterCellsToTaxonomyVariantLevel(cells, row) {
    const allowed = parseTaxonomyVariantLabels(row);
    if (!allowed.length) return cells ?? [];
    return (cells ?? []).filter((c) => c && labelAllowedForRow(c.label, row));
  }

  /** Variant-level labels only (taxonomy column L). Dedup fallbacks may add extra labels. */
  const VARIANT_LEVEL_LABELS = new Set([
    "color",
    "product volume",
    "fragrance",
    "skin type",
    "single serving size",
    "size",
    "set of",
    "pack size",
    "pack of",
    "container type",
    "hair type",
    "fragrance type",
    "flavor",
    "age group",
    "returnable",
    "quantity",
    "breed size",
    "number of sheets",
    "number of layers",
    "strength capacity",
    "style",
    "battery type",
    "voltage",
  ]);

  const PACK_COUNT_LABEL_KEYS = [
    "single serving size",
    "set of",
    "pack of",
    "pack size",
  ];

  function packLabelRank(label) {
    const key = normalizeVariantLabel(label);
    if (key.includes("single serving")) return 0;
    if (key === "set of") return 1;
    if (key === "pack of") return 2;
    if (key === "pack size") return 3;
    if (key === "product volume" || key === "volume") return 4;
    if (key === "size" || key.includes("tamanho")) return 5;
    return 50;
  }

  function labelImpliesAgeGroup(key) {
    if (key === "age group" || key === "age") return true;
    if (/\bage\s*group\b/.test(key)) return true;
    if (/\bage\b/.test(key) && !key.includes("storage") && !key.includes("packaging")) return true;
    return false;
  }

  function isSanitaryRow(row) {
    const leaf = (row.class_leaf || "").toLowerCase();
    const path = (row.class_path || "").toLowerCase();
    const name = (row.nome || "").toLowerCase();
    return (
      /sanitary|feminine|menstrual|feminine hygiene/.test(leaf) ||
      /sanitary|feminine|menstrual/.test(path) ||
      /\b(absorvente|intimus|always|plenitud|panty liner|tampon|tampão|protetor diário|calcinha)\b/.test(name)
    );
  }

  function isDiaperRow(row) {
    const leaf = (row.class_leaf || "").trim().toLowerCase();
    const path = (row.class_path || "").toLowerCase();
    return leaf === "diapers" || /diapers/.test(path) || /\bfralda\b/i.test(row.nome || "");
  }

  function isFoodOrBeverageRow(row) {
    const leaf = (row.class_leaf || "").toLowerCase();
    const path = (row.class_path || "").toLowerCase();
    const name = (row.nome || "").toLowerCase();
    if (
      /\b(biscoito|suco|néctar|nectar|vinho|vinagre|cerveja|chopp|chocolate|bala|pirulito|macarrão|macarrao|massa|molho|conserva|snack|doce de|pão de|pao de|noodles|cup noodles|barbecue)\b/.test(
        name,
      )
    ) {
      return true;
    }
    if (/biscuit|cookie|wine|chocolate|confection|pasta|sauce|beverage|grocery|food/.test(leaf)) return true;
    if (/food|beverage|grocery|wine|snack/.test(path)) return true;
    return false;
  }

  function extractSanitaryLine(name) {
    const n = String(name || "").toUpperCase();
    if (/\bNOTURNO\b/.test(n)) return "Overnight";
    if (/\bSECA\b/.test(n)) return "Dry";
    if (/\bSUAVE\b/.test(n)) return "Soft";
    if (/\b(C\/ABAS|COM ABAS)\b/.test(n)) return "With wings";
    if (/\bSEM ABAS\b/.test(n)) return "No wings";
    return "";
  }

  function extractColor(name) {
    const n = name.toUpperCase();
    const m = n.match(
      /\b(PRETO|PRETA|BLACK|BRANCO|WHITE|VERMELHO|RED|AZUL|BLUE|ROSA|PINK|VERDE|GREEN|AMARELO|YELLOW|ROXO|PURPLE|CINZA|GRAY|GREY|BEGE|BEIGE|NUDE|TRANSPARENTE|CLEAR|LARANJA|ORANGE|MARROM|BROWN|DOURAD|GOLD|PRATA|SILVER|CLARA|MEDIA|MORENA|MORANGO|CHOCOLATE)\b/,
    );
    if (m) return titleCase(m[1]);
    const tint = n.match(/\bTINT\b.*?\b(\d[\d.]+\s*\w*)/);
    if (tint) return tint[1].trim();
    const fromVariant = extractFragranceOrVariant(name);
    if (fromVariant && /^(Azul|Rosa|Roxo|Obscuro|Claro|Lavanda)/i.test(fromVariant)) return fromVariant;
    return "";
  }

  function extractSkinType(name) {
    const n = name.toUpperCase();
    if (/PELE\s+OLEOSA|PELE OLEO/.test(n)) return "Oily skin";
    if (/PELE\s+CLARA/.test(n)) return "Fair skin";
    if (/PELE\s+MORENA/.test(n)) return "Deep skin";
    if (/\b(SECA|DRY)\b/.test(n) && !/\bABS\b|\bABSORV/.test(n)) return "Dry";
    if (/\b(OLEOSA|OILY)\b/.test(n)) return "Oily";
    if (/\b(MISTA|COMBINATION)\b/.test(n)) return "Combination";
    if (/\b(SENSIVEL|SENSÍVEL|SENSITIVE)\b/.test(n)) return "Sensitive";
    if (/\b(NORMAL)\b/.test(n)) return "Normal";
    return "";
  }

  function extractHairTypeVariant(name) {
    const n = name.toUpperCase();
    if (/\b(CACHEAD|CURLY|CRESPO)\b/.test(n)) return "Curly";
    if (/\b(LISO|STRAIGHT)\b/.test(n)) return "Straight";
    if (/\b(ONDULAD|WAVY)\b/.test(n)) return "Wavy";
    if (/\b(COLORID|DYED|TINGID)\b/.test(n)) return "Colored";
    return "";
  }

  function extractGarmentOrPackSize(name) {
    const n = name.toUpperCase();
    const garment = n.match(/\b(PP|P|M|G|GG|XG|XXG|G1|G2|G3|EG|EGG)\b/);
    if (garment) return garment[1];
    const un = n.match(/\b(\d+)\s*UN(?:IDADES)?\b/);
    if (un) return `${un[1]} units`;
    return extractPackOf(name) || extractPackLegacy(name);
  }

  /** Footwear sizes in Vila Nova names (Havaianas: 37, 37/8, 41/2, 41/42, …). */
  function extractFootwearSize(name) {
    const raw = String(name || "");
    const head = raw.split(/\s+-\s+(?:Havaianas|Cód\.?:)/i)[0].trim() || raw;
    const pair = head.match(/\b(\d{2,3}\/\d{1,2})\b/);
    if (pair) return pair[1];
    const beforeBrand = raw.match(/\b(\d{2,3})\s+-\s+Havaianas\b/i);
    if (beforeBrand) return beforeBrand[1];
    const tail = head.match(/\b(\d{2,3})\s*$/);
    if (tail) return tail[1];
    return "";
  }

  function extractReturnableFlag(name) {
    const n = name.toUpperCase();
    if (/\b(RETORNAVEL|RETORNÁVEL|RETURNABLE)\b/.test(n)) return "Returnable";
    if (/\b(DESCARTAVEL|DESCARTÁVEL|DISPOSABLE)\b/.test(n)) return "Disposable";
    return "";
  }

  /**
   * Infer value for a label — no cross-label fallback (avoids e.g. Storage Type → volume).
   */
  function extractVariantAttrValue(label, row) {
    const name = row.nome || "";
    const cat = row.categoria || row.class_leaf || "";
    const key = normalizeVariantLabel(label);

    if (key === "color" || key === "cor") return extractColor(name);
    if (key === "product volume" || key === "volume") {
      const vol = isFabricSoftenerRow(row)
        ? firstNonEmpty(extractFabricSoftenerVolume(name), extractVolume(name))
        : extractVolume(name);
      return packGridValueForLabel(label, name) || vol;
    }
    if (key === "fragrance" || key === "fragrância") return extractFragranceOrVariant(name);
    if (key === "fragrance type") {
      if (isFabricSoftenerRow(row)) {
        return firstNonEmpty(extractFabricSoftenerFragranceType(name), extractFragranceOrVariant(name));
      }
      return extractFragranceOrVariant(name) || extractProductType(name, cat);
    }
    if (key === "skin type") return extractSkinType(name);
    if (key.includes("single serving")) {
      return (
        packGridValueForLabel(label, name) ||
        extractVolume(name) ||
        extractPackLegacy(name)
      );
    }
    if (key === "size") {
      if (isTrashBagRow(row)) return firstNonEmpty(extractTrashBagLiters(name), extractGarmentOrPackSize(name));
      if (isSanitaryRow(row)) return firstNonEmpty(extractSanitaryLine(name), extractAbsorbencyOrSize(name));
      if (isDiaperRow(row)) {
        return firstNonEmpty(extractDiaperSize(name), extractGarmentOrPackSize(name));
      }
      return (
        extractFootwearSize(name) ||
        extractGarmentOrPackSize(name) ||
        extractVolume(name)
      );
    }
    if (key === "set of" || key === "pack size" || key === "pack of") {
      let packed = packGridValueForLabel(label, name) || extractPackOf(name);
      if (isMissingAttrValue(packed) && !isFabricSoftenerRow(row)) {
        packed = extractPackLegacy(name);
      }
      if (!isMissingAttrValue(packed) && looksLikeVolumeToken(packed)) {
        packed = isFabricSoftenerRow(row) ? extractPackOf(name) : "";
      }
      if (!isMissingAttrValue(packed)) return packed;
      const n = name.toUpperCase();
      if (isCigaretteRow(row)) return "1 pack";
      if (/\bMAÇO\b|\bMACO\b/.test(n)) return "1 pack";
      if (/\bBOX\b/.test(n)) return "1 box";
      if (/\bESCOVA\b/.test(n)) return "1 unit";
      if (isBatteryRow(row) && /\bCOM\s+1\s+UND\b/.test(n)) return "1";
      return "";
    }
    if (key === "battery type") return extractBatteryType(name);
    if (key === "voltage") return extractBatteryVoltage(name);
    if (key === "container type") return extractContainerType(name, cat);
    if (key === "hair type") return extractHairTypeVariant(name);
    if (key === "flavor" || key === "sabor") {
      if (isPetFoodRow(row)) return firstNonEmpty(extractPetFoodFlavor(name), extractFlavorOrFeatures(name, row));
      return isFoodOrBeverageRow(row) ? extractFlavorOrFeatures(name, row) : "";
    }
    if (key === "quantity") return firstNonEmpty(extractVolume(name), extractPackLegacy(name));
    if (key === "breed size") {
      const size = extractPetBreedSize(name);
      return size || (isPetFoodRow(row) ? "All breeds" : "");
    }
    if (key === "number of sheets") return extractToiletPaperSheets(name);
    if (key === "number of layers") return extractToiletPaperLayers(name);
    if (key === "strength capacity") return extractTrashBagStrength(name);
    if (key === "style") {
      const n = name.toUpperCase();
      if (/\bLED\b/.test(n)) return "LED";
      if (/\bFLUOR|FLUORESCENTE\b/.test(n)) return "Fluorescent";
      if (/\bINCAND\b/.test(n)) return "Incandescent";
      return "";
    }
    if (labelImpliesAgeGroup(key)) return extractAgeGroup(name);
    if (key === "returnable") return extractReturnableFlag(name);

    return "";
  }

  function normalizeAttrValueKey(value) {
    return String(value ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  }

  function isSingleServingLabel(label) {
    return normalizeVariantLabel(label).includes("single serving");
  }

  function extractWineType(name) {
    const n = String(name || "").toUpperCase();
    if (/\bVINAGRE\b/.test(n)) return "";
    if (/\bCOLORA|TINTURA|TONALIZ\b/.test(n)) return "";
    if (/\bVINHO\b/.test(n) === false && !/\b(SAUVIGNON|CABERNET|MERLOT|MALBEC|TANNAT)\b/.test(n)) return "";
    if (/\bROSE\b|ROSÉ\b/.test(n)) return "Rosé";
    if (/\bBRANC/.test(n)) return "White";
    if (/\bTINTO\b|\bTINTA\b/.test(n)) return "Red";
    if (/\bESPUMANTE\b|\bBRUT\b/.test(n)) return "Sparkling";
    if (/\bSUAV/.test(n)) return "Sweet";
    if (/\bSECO\b|\bSEC\b(?![A-Z])/.test(n)) return "Dry";
    return "";
  }

  function extractVinegarType(name) {
    const n = String(name || "").toUpperCase();
    if (!/\bVINAGRE\b/.test(n)) return "";
    if (/\bTINT/.test(n)) return "Red wine vinegar";
    if (/\bBRANC/.test(n)) return "White wine vinegar";
    if (/\bBALSAM/.test(n)) return "Balsamic";
    if (/\bMACA|MAÇÃ\b/.test(n)) return "Apple cider vinegar";
    if (/\bALCOOL\b/.test(n)) return "Alcohol vinegar";
    return "Wine vinegar";
  }

  function extractGrapeType(name) {
    const grapes = [
      "CABERNET",
      "MERLOT",
      "MALBEC",
      "PINOT",
      "CHARDONNAY",
      "SAUVIGNON",
      "TANNAT",
      "MOSCATEL",
      "TEMPRANILLO",
      "SYRAH",
      "CARMENERE",
    ];
    const n = String(name || "").toUpperCase();
    const hit = grapes.find((g) => n.includes(g));
    return hit ? titleCase(hit) : "";
  }

  function extractGender(name) {
    const n = String(name || "").toUpperCase();
    if (/\bFEMININ|WOMEN|MULHER/.test(n)) return "Female";
    if (/\bMASCULIN|FOR MEN|HOMEM\b/.test(n) || /\bMEN'S\b/.test(n) || /\bFOR MEN\b/.test(n)) return "Male";
    if (/\bINFANTIL|KIDS|BABY|BEBÊ|JUNIOR\b/.test(n)) return "Kids";
    if (/\bUNISSEX\b/.test(n)) return "Unisex";
    return "";
  }

  function extractVegetableType(name) {
    const n = String(name || "").toUpperCase();
    const veg = n.match(
      /\b(MILHO|ERVILHA|PALMITO|AZEITONA|PEPINO|PIMENTÃO|PIMENTAO|SELETA|MISTA|LEGUMES|TOMATE|MANGA|ABACAXI)\b/,
    );
    if (veg) return titleCase(veg[1]);
    return "";
  }

  function extractHairColorShade(name) {
    const raw = String(name || "");
    const n = raw.toUpperCase();
    const code = raw.match(/\b(\d{1,2}\.\d{1,2})\b/);
    const shade = raw.match(
      /\b(louro\s*\w*|marsala|preto\s*onix|castanho\s*\w*|ruivo\s*\w*|chocolate\s*\w*|acaju\s*\w*|borgonha\s*\w*|grafite|platin|bege\s*\w*)\b/i,
    );
    if (shade && code) return `${titleCase(shade[1].replace(/\s+/g, " "))} ${code[1]}`;
    if (shade) return titleCase(shade[1].replace(/\s+/g, " "));
    if (code) return code[1];
    if (/\bCOLORA|TINTURA|TONALIZ/.test(n)) return extractColor(name);
    return "";
  }

  function formatDiaperSizeToken(token) {
    const t = String(token || "").trim();
    if (!t) return "";
    if (/^g\s*\/\s*xg$/i.test(t) || /^gxg$/i.test(t)) return "G/XG";
    if (/^p\s*\/\s*m$/i.test(t) || /^pm$/i.test(t)) return "P/M";
    if (/^xxxg$/i.test(t)) return "XXXG";
    if (/^xxg$/i.test(t)) return "XXG";
    if (/^xg$/i.test(t)) return "XG";
    if (/^rn$/i.test(t)) return "RN";
    return t.toUpperCase();
  }

  function extractDiaperSize(name) {
    const raw = String(name || "");
    const n = raw.toUpperCase();
    const composite = n.match(/\b(G\s*\/\s*XG|G\s*XG|GXG|P\s*\/\s*M|P\s*M|PM)\b/);
    if (composite) return formatDiaperSizeToken(composite[1].replace(/\s+/g, ""));
    const beforeUnits = n.match(/\b(XXXG|XXG|XG|GG|EG|G|M|P|RN)\s+\d+\s*UN\b/);
    if (beforeUnits) return formatDiaperSizeToken(beforeUnits[1]);
    if (/\bGRANDINHOS?\b/.test(n)) return "Grandinho";
    const tamanho = n.match(/\bTAMANHO\s+(XXXG|XXG|XG|GG|EG|G|M|P|RN)\b/);
    if (tamanho) return formatDiaperSizeToken(tamanho[1]);
    const tagged = n.match(/\b(XXXG|XXG|XG|GG|EG|G|M|P|RN)\b/g);
    if (tagged?.length) {
      const preferred = ["XXXG", "XXG", "XG", "GG", "EG", "G", "M", "P", "RN"];
      const hit = preferred.find((p) => tagged.includes(p));
      if (hit) return formatDiaperSizeToken(hit);
    }
    return "";
  }

  /** Taxonomy L only has Pack Size for diapers — prepend inferred Size when present. */
  function enrichDiaperVariantCells(cells, row) {
    if (!isDiaperRow(row)) return cells;
    if (cells.some((c) => normalizeVariantLabel(c.label) === "size")) return cells;
    const sizeVal = extractDiaperSize(row.nome || "");
    if (isMissingAttrValue(sizeVal)) return cells;
    return filterVisibleAttrs([{ label: "Size", value: sizeVal }, ...cells]).slice(0, 3);
  }

  function extractAttrValueForLabel(label, row) {
    const name = row.nome || "";
    const cat = row.categoria || row.class_leaf || "";
    const key = normalizeVariantLabel(label);
    const leaf = (row.class_leaf || "").toLowerCase();

    if (VARIANT_LEVEL_LABELS.has(key)) {
      if (key === "color" || key === "cor") {
        if (leaf === "hair coloring" || /\b(colora|tintura|tonaliz|louro|marsala|koleston|excellence)\b/i.test(name)) {
          return firstNonEmpty(extractHairColorShade(name), extractColor(name));
        }
        if (leaf === "nail care" || /\besm\b|esmalte\b/i.test(name)) {
          return firstNonEmpty(extractColor(name), extractHairColorShade(name));
        }
        return extractColor(name);
      }
      return extractVariantAttrValue(label, row);
    }

    if (key === "wine type") return extractWineType(name);
    if (key === "vinegar type") return extractVinegarType(name);
    if (key === "grape type") return extractGrapeType(name);
    if (key === "benefits") return extractBenefits(name, cat, row);
    if (key === "gender") return extractGender(name);
    if (key === "vegetable type") return extractVegetableType(name);
    if (key === "features") {
      if (isSanitaryRow(row)) return extractSanitaryLine(name);
      return firstNonEmpty(extractFlavorOrFeatures(name, row), extractProductType(name, cat));
    }
    if (key === "product type") return extractProductType(name, cat);
    return "";
  }

  /** Vila Nova — when variant attrs collide on value, keep Single Serving Size and swap the other label. */
  function vilanovaDuplicateFallbackLabels(row) {
    const leaf = (row.class_leaf || "").trim().toLowerCase();
    const name = (row.nome || "").toLowerCase();

    if (/\bvinagre\b/.test(name)) return ["Vinegar Type", "Flavor"];
    if (leaf === "wine" && /\bvinho\b/.test(name) && !/\bvinagre\b/.test(name)) return ["Wine Type", "Grape Type"];
    if (leaf === "hair coloring" || /\b(colora|tintura|tonaliz)\b/.test(name)) return ["Color"];
    if (leaf === "nail care" || /\besm\b|esmalte\b/.test(name)) return ["Color"];
    if (isSanitaryRow(row)) return ["Color", "Features"];
    if (isDiaperRow(row)) return ["Size"];
    if (leaf === "biscuits & cookies" || /\bbiscoito\b/.test(name)) return ["Flavor"];
    if (/\bsuco\b|néctar|nectar\b/.test(name)) return ["Flavor"];
    if (leaf === "chocolate" || /\b(bala|pirulito|doce de)\b/.test(name)) return ["Flavor"];
    if (/\bconserva\b/.test(name)) return ["Vegetable Type", "Flavor"];
    if (/\bmolho\b/.test(name)) return ["Flavor"];
    if (/\b(detergente|limpeza|desinfet|alvejante|sabão em pó|sabao em po|multiuso|limpador)\b/.test(name)) {
      return ["Fragrance Type", "Benefits"];
    }
    if (
      leaf === "soaps & shower gels" ||
      leaf === "deodorants & antiperspirants" ||
      leaf === "toothpaste" ||
      leaf === "mouthwash" ||
      /\b(shampoo|condicionador|condicion|sabonete|sabão líquido|desodorant|creme dental|pasta dental|enxaguante)\b/.test(
        name,
      )
    ) {
      return ["Benefits", "Gender", "Features"];
    }
    return ["Color", "Fragrance", "Fragrance Type", "Benefits", "Features"];
  }

  function resolveDuplicateVariantAttrs(cells, row) {
    if (cells.length < 2) return cells;

    const groups = new Map();
    cells.forEach((cell, index) => {
      const key = normalizeAttrValueKey(cell.value);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ ...cell, index });
    });

    const replaceIndices = new Set();
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      const serving = group.find((g) => isSingleServingLabel(g.label));
      const keep =
        serving ??
        group.reduce((best, g) => (packLabelRank(g.label) < packLabelRank(best.label) ? g : best));
      group.forEach((g) => {
        if (g.index !== keep.index) replaceIndices.add(g.index);
      });
    }

    if (!replaceIndices.size) return cells;

    const fallbacks = vilanovaDuplicateFallbackLabels(row);
    const kept = cells.filter((_, i) => !replaceIndices.has(i));
    const usedLabels = new Set(kept.map((c) => normalizeVariantLabel(c.label)));
    const usedValues = new Set(kept.map((c) => normalizeAttrValueKey(c.value)));

    const pickReplacement = () => {
      const taxonomyFirst = parseTaxonomyVariantLabels(row).filter(
        (label) => !usedLabels.has(normalizeVariantLabel(label)),
      );
      const strictTaxonomy = taxonomyFirst.length > 0 || parseTaxonomyVariantLabels(row).length > 0;
      const candidates = [...taxonomyFirst, ...fallbacks];
      for (const label of candidates) {
        const lk = normalizeVariantLabel(label);
        if (usedLabels.has(lk)) continue;
        if (strictTaxonomy && !labelAllowedForRow(label, row)) continue;
        if (lk === "flavor" && !isFoodOrBeverageRow(row)) continue;
        if (lk === "product type") continue;
        const value = extractAttrValueForLabel(label, row);
        if (isMissingAttrValue(value)) continue;
        const vk = normalizeAttrValueKey(value);
        if (usedValues.has(vk)) continue;
        usedLabels.add(lk);
        usedValues.add(vk);
        return { label, value };
      }
      return null;
    };

    const out = cells
      .map((cell, index) => {
        if (!replaceIndices.has(index)) return cell;
        return pickReplacement();
      })
      .filter(Boolean);

    return out;
  }

  function normalizeAttrValueKeyLoose(value) {
    return String(value ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
  }

  function readExplicitVariantAttrs(row) {
    const out = [];
    const usedValues = new Set();
    for (let i = 1; i <= 3; i++) {
      const label = String(row[`attr_name_${i}`] ?? "").trim();
      if (!label) continue;
      const value = String(row[`attr_value_${i}`] ?? "").trim();
      if (!value) continue;
      const vk = normalizeAttrValueKeyLoose(value);
      if (usedValues.has(vk)) continue;
      usedValues.add(vk);
      out.push({ label, value });
    }
    const filtered = filterCellsToTaxonomyVariantLevel(out, row);
    return filtered.length ? filtered : null;
  }

  /** Taxonomy sheet column `attrs_variant_level` (pipe-separated labels, up to 3 cells). */
  function buildVariantLevelAttributes(row) {
    const taxonomyLabels = parseTaxonomyVariantLabels(row).slice(0, 3);

    const explicit = readExplicitVariantAttrs(row);
    if (explicit?.length) {
      let visible = filterVisibleAttrs(applyPackGridToCells(explicit, row));
      const resolved = filterVisibleAttrs(
        filterCellsToTaxonomyVariantLevel(resolveDuplicateVariantAttrs(visible, row), row),
      );
      return ensureMinimumVariantAttrs(
        enrichDiaperVariantCells(applyPackGridToCells(resolved, row), row),
        row,
      );
    }

    if (!taxonomyLabels.length) return ensureMinimumVariantAttrs([], row);

    const cells = taxonomyLabels.map((label) => ({
      label,
      value: extractAttrValueForLabel(label, row),
    }));
    let visible = filterVisibleAttrs(applyPackGridToCells(cells, row));
    const resolved = filterVisibleAttrs(
      filterCellsToTaxonomyVariantLevel(resolveDuplicateVariantAttrs(visible, row), row),
    );
    const enriched = enrichDiaperVariantCells(applyPackGridToCells(resolved, row), row);
    return ensureMinimumVariantAttrs(enriched, row);
  }

  /** Okajima commercial `categoria` → card labels (proposal A, specs-details/okajima-categoria-catalog-class-proposal.md) */
  function normalizeOkajimaCategoria(raw) {
    let c = String(raw ?? "").trim();
    if (c === "'OUTROS'" || c === '"OUTROS"') return "OUTROS";
    return c;
  }

  function extractFlavorOrFeatures(name, row) {
    if (row && isSanitaryRow(row)) return "";
    const n = name.toUpperCase();
    const flavor = n.match(
      /\b(MORANGO|CHOCOLATE|BRIGADEIRO|MENTA|CITRUS|ICEHORTELA|HORTELA|COCO|LAVANDA|ALGODAO|MANGA|MELANCIA|LIMÃO|LIMAO|LARANJA|BAUNILHA|DAMASCO|CACAU|BANANA|CANELA|MILHO|CHURRASCO|BARBECUE|WHISKY|CHEDDAR|QUEIJO)\b/,
    );
    if (flavor) {
      if (flavor[1] === "LIMAO" || flavor[1] === "LIMÃO") return "Limão";
      return titleCase(flavor[1]);
    }
    if (/\bS\/ALC|SEM ALCOOL\b/.test(n)) return "Alcohol-free";
    if (/\bWHITENING|SENSITIVE\b/.test(n)) {
      const w = n.match(/\b(WHITENING|SENSITIVE)\b/);
      if (w) return titleCase(w[1]);
    }
    const scent = extractFragranceOrVariant(name);
    if (scent && row && !isFoodOrBeverageRow(row) && /^(Suave)$/i.test(scent)) return "";
    return scent;
  }

  function extractSpf(name) {
    const m = name.match(/\bFPS\s*(\d+)/i);
    return m ? `SPF ${m[1]}` : "";
  }

  function extractHairConcern(name) {
    const n = name.toUpperCase();
    const hit = n.match(
      /\b(CACHOS|CACHEADOS|LISOS|HIDRATA|REPAIR|BOND|NUTRITIV|CRESPINHOS|LAMINADO|DEFINID)\w*/i,
    );
    if (hit) return titleCase(hit[0]);
    return firstNonEmpty(extractFragranceOrVariant(name));
  }

  function extractHairType(name) {
    return extractHairConcern(name) || "—";
  }

  /** Okajima catalog rows — not Vila Nova variant Hair Type. */
  function extractOkajimaHairType(name) {
    return extractHairConcern(name) || "—";
  }

  function extractHoldLevel(name) {
    const n = name.toUpperCase();
    if (/\bLISOS\s+FINOS\b/.test(n)) return "Fine straight";
    if (/\bCACHOS\b/.test(n)) return "Curly";
    return extractHairConcern(name);
  }

  function extractSurfaceType(name) {
    const n = name.toUpperCase();
    if (/ALUMIN/.test(n)) return "Aluminum";
    if (/INOX|INOXID/.test(n)) return "Stainless steel";
    if (/MULTI/.test(n)) return "Multi-surface";
    return "";
  }

  function extractPackSize(name) {
    return firstNonEmpty(extractPackOf(name), extractVolume(name), extractPackLegacy(name));
  }

  function extractPastaType(name) {
    const n = name.toUpperCase();
    const shape = n.match(/\b(ALFABETO|ARGOLA|AVE\s*MARIA|PENNE|PARAFUSO|ESPAGUETE|FUSILLI)\b/);
    if (shape) return titleCase(shape[1]);
    return "Dry pasta";
  }

  function extractAbsorbencyOrSize(name) {
    const n = name.toUpperCase();
    if (/\bMINI\b/.test(n)) return "Mini";
    if (/\bMEDIO|MÉDIO|MED\b/.test(n)) return "Medium";
    if (/\bSUPER\b/.test(n)) return "Super";
    if (/\bLONGO|LONG\b/.test(n)) return "Long";
    if (/\bGDE|GRANDE\b/.test(n)) return "Large";
    return "Standard";
  }

  function extractBristleOrFeatures(name) {
    const n = name.toUpperCase();
    if (/\bMACIA\b/.test(n)) return "Soft bristles";
    if (/\bMEDIA\b/.test(n)) return "Medium bristles";
    if (/\bEXT\b/.test(n)) return "Compact head";
    return "Manual brush";
  }

  function extractBenefits(name, cat = "", row) {
    if (row && isSanitaryRow(row)) return firstNonEmpty(extractSanitaryLine(name));
    return firstNonEmpty(extractHairConcern(name), extractFlavorOrFeatures(name, row), extractProductType(name, cat));
  }

  function extractScent(name) {
    return firstNonEmpty(extractFragranceOrVariant(name), extractFlavorOrFeatures(name));
  }

  function extractSweetenerType(name) {
    const n = name.toUpperCase();
    if (/STEVIA/.test(n)) return "Stevia sweetener";
    if (/SUCRALOSE|SACARINA/.test(n)) return "Sucralose sweetener";
    if (/ERITRITOL/.test(n)) return "Erythritol sweetener";
    if (/XILITOL/.test(n)) return "Xylitol sweetener";
    if (/ADOCANTE/.test(n)) return "Liquid sweetener";
    return "Sweetener";
  }

  function buildLabeled(row, labels, values) {
    return toCells(labels, values).slice(0, 3);
  }

  function okajimaBuilders() {
    const n = (row) => row.nome || "";
    const c = (row) => row.categoria || "";

    return {
      OUTROS: (row) =>
        buildLabeled(row, PILOT.fallback.labels, [
          extractContainerType(n(row), c(row)) || extractProductType(n(row), c(row)) || "Household",
          extractVolume(n(row)),
          extractPackOf(n(row)) || "—",
        ]),
      "DEMAIS MARCAS": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Benefits"], [
          extractProductType(n(row), c(row)) || "Skin care",
          extractVolume(n(row)),
          extractBenefits(n(row), c(row)) || row.marca,
        ]),
      PESSOAIS: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Features"], [
          extractProductType(n(row), c(row)) || "Mouthwash",
          extractVolume(n(row)) || extractPackSize(n(row)),
          extractFlavorOrFeatures(n(row)) || "Antiseptic",
        ]),
      CORPO: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Scent"], [
          extractProductType(n(row), c(row)) || "Body wash",
          extractVolume(n(row)),
          extractScent(n(row)),
        ]),
      "FLORA PC - KARINA + OX": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Benefits"], [
          extractProductType(n(row), c(row)) || "Hair treatment",
          extractVolume(n(row)),
          extractBenefits(n(row), c(row)),
        ]),
      "ESMALTES RISQUE": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Color"], [
          "Nail polish",
          extractVolume(n(row)) || "8 ml",
          extractColor(n(row)) || titleCase(n(row).split(" ").slice(-2).join(" ")),
        ]),
      "JJ BABY": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Age Group"], [
          extractProductType(n(row), c(row)) || "Baby hair care",
          extractVolume(n(row)),
          extractAgeGroup(n(row)),
        ]),
      "PINHO BRIL/MON BIJOU": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Scent"], [
          "Fabric softener",
          extractVolume(n(row)),
          extractScent(n(row)) || "Fresh",
        ]),
      "FRANCIS *CAMP EXTRA BIMES": (row) =>
        buildLabeled(row, PILOT.personal_care.labels, [
          "Deodorant",
          extractVolume(n(row)),
          extractScent(n(row)) || row.marca,
        ]),
      ELSEVE: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Benefits"], [
          "Conditioner",
          extractVolume(n(row)),
          extractBenefits(n(row), c(row)),
        ]),
      "FLORA PC - KOLENE": (row) =>
        buildLabeled(row, ["Product Type", "Pack Size", "Hair type"], [
          "Curl activator",
          extractPackSize(n(row)),
          extractHairType(n(row)),
        ]),
      "MASSAS GALO E RENATA": (row) =>
        buildLabeled(row, ["Pasta Type", "Packaging Type", "Pack Size"], [
          extractPastaType(n(row)),
          extractContainerType(n(row), c(row)) || "Pack",
          extractPackSize(n(row)),
        ]),
      "FLORA PC - NEUTROX": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Benefits"], [
          "Conditioner",
          extractVolume(n(row)),
          extractBenefits(n(row), c(row)) || "Classic",
        ]),
      "TRATAMENTO/REPARADOR DE PONTAS": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Benefits"], [
          "Hair treatment",
          extractVolume(n(row)) || extractPackSize(n(row)),
          extractBenefits(n(row), c(row)),
        ]),
      "COLORAÇÃO-MAXTON": (row) =>
        buildLabeled(row, ["Product Type", "Color", "Pack Size"], [
          "Hair color",
          extractColor(n(row)),
          extractPackSize(n(row)) || "Kit",
        ]),
      "INFANTIL KIDS": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Age Group"], [
          extractProductType(n(row), c(row)) || "Kids hair care",
          extractVolume(n(row)),
          extractAgeGroup(n(row)),
        ]),
      "PHYTODERM *EXTRA": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Fragrance"], [
          /COL\b/i.test(n(row)) ? "Cologne" : "Body spray",
          extractVolume(n(row)) || extractPackSize(n(row)),
          extractScent(n(row)) || row.marca,
        ]),
      NOVEX: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Benefits"], [
          "Hair mask",
          extractVolume(n(row)) || extractPackSize(n(row)),
          extractBenefits(n(row), c(row)),
        ]),
      TRANSFORMAÇÃO: (row) =>
        buildLabeled(row, ["Product Type", "Pack Size", "Hair type"], [
          "Hair straightening kit",
          extractPackSize(n(row)) || "Kit",
          extractHairType(n(row)),
        ]),
      SAPÓLIO: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Surface type"], [
          "Surface cleaner",
          extractVolume(n(row)),
          extractSurfaceType(n(row)) || "Metal",
        ]),
      "KENVUE ORAL": (row) =>
        buildLabeled(row, ["Product Type", "Pack of", "Features"], [
          "Toothbrush",
          extractPackOf(n(row)) || "1",
          extractBristleOrFeatures(n(row)),
        ]),
      GELATINA: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Hair type"], [
          /\bGEL\b/.test(n(row).toUpperCase()) ? "Styling gel" : "Hair gel",
          extractVolume(n(row)) || extractPackSize(n(row)),
          extractHoldLevel(n(row)),
        ]),
      BISCOITO: (row) =>
        buildLabeled(row, ["Product Type", "Packaging Type", "Pack Size"], [
          firstNonEmpty(extractFlavorOrFeatures(n(row)), "Biscuit"),
          extractContainerType(n(row), c(row)) || "Pack",
          extractPackSize(n(row)),
        ]),
      "FLORA PC - HYDRATTA": (row) =>
        buildLabeled(row, PILOT.personal_care.labels, [
          "Deodorant",
          extractVolume(n(row)),
          extractScent(n(row)),
        ]),
      COLORAÇÃO: (row) =>
        buildLabeled(row, ["Product Type", "Color", "Pack Size"], [
          "Hair color",
          extractColor(n(row)),
          extractPackSize(n(row)) || "Kit",
        ]),
      CEPACOL: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Flavor"], [
          "Mouthwash",
          extractVolume(n(row)),
          extractFlavorOrFeatures(n(row)),
        ]),
      "NEUTROGENA SUN": (row) =>
        buildLabeled(row, ["SPF", "Product Volume", "Skin type"], [
          extractSpf(n(row)),
          extractVolume(n(row)),
          extractSkinType(n(row)),
        ]),
      "SANPRO INTERMENSTRUAL": (row) =>
        buildLabeled(row, ["Product Type", "Pack of", "Absorbency or Size"], [
          "Panty liner",
          extractPackOf(n(row)),
          extractAbsorbencyOrSize(n(row)),
        ]),
      DIFERENCIADO: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Age Group"], [
          /REPELENTE/.test(n(row).toUpperCase()) ? "Insect repellent" : extractProductType(n(row), c(row)),
          extractVolume(n(row)),
          extractAgeGroup(n(row)),
        ]),
      "LINHA KIDS": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Age Group"], [
          "Kids conditioner",
          extractVolume(n(row)),
          extractAgeGroup(n(row)),
        ]),
      "BARUEL BABY": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Age Group"], [
          extractProductType(n(row), c(row)) || "Baby care",
          extractVolume(n(row)),
          "Baby",
        ]),
      SUNLESS: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Color"], [
          "Temporary color",
          extractVolume(n(row)),
          extractColor(n(row)),
        ]),
      "ABS NOTURNO": (row) =>
        buildLabeled(row, ["Product Type", "Pack of", "Absorbency or Size"], [
          "Sanitary napkin",
          extractPackOf(n(row)),
          extractAbsorbencyOrSize(n(row)),
        ]),
      "ADOCANTES SACARINA/SUCRALOSE": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Packaging Type"], [
          extractSweetenerType(n(row)),
          extractVolume(n(row)),
          extractContainerType(n(row), c(row)) || "Bottle",
        ]),
      "ADOCANTES NATURAIS": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Packaging Type"], [
          extractSweetenerType(n(row)),
          extractVolume(n(row)),
          extractContainerType(n(row), c(row)) || "Bottle",
        ]),
      "SANPRO INTERNAL": (row) =>
        buildLabeled(row, ["Product Type", "Pack of", "Absorbency or Size"], [
          "Tampon",
          extractPackOf(n(row)),
          extractAbsorbencyOrSize(n(row)),
        ]),
      "ABS SEMPRE LIVRE": (row) =>
        buildLabeled(row, ["Product Type", "Pack of", "Absorbency or Size"], [
          "Sanitary napkin",
          extractPackOf(n(row)),
          extractAbsorbencyOrSize(n(row)),
        ]),
      __SANITARY_PAD__: (row) =>
        buildLabeled(row, ["Product Type", "Pack of", "Absorbency or Size"], [
          "Sanitary napkin",
          extractPackOf(n(row)),
          extractAbsorbencyOrSize(n(row)),
        ]),
      __TAMPON__: (row) =>
        buildLabeled(row, ["Product Type", "Pack of", "Absorbency or Size"], [
          "Tampon",
          extractPackOf(n(row)),
          extractAbsorbencyOrSize(n(row)),
        ]),
      __DEODORANT__: (row) =>
        buildLabeled(row, PILOT.personal_care.labels, [
          "Deodorant",
          extractVolume(n(row)),
          extractScent(n(row)),
        ]),
      __NAIL__: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Color"], [
          "Nail polish",
          extractVolume(n(row)) || "8 ml",
          extractColor(n(row)) || titleCase(n(row).split(" ").slice(-2).join(" ")),
        ]),
      __HAIR_DEFAULT__: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Benefits"], [
          extractProductType(n(row), c(row)) || "Hair care",
          extractVolume(n(row)),
          extractBenefits(n(row), c(row)),
        ]),
    };
  }

  const OKAJIMA_BUILDERS = okajimaBuilders();

  function isCoffeeProduct(row) {
    const blob = `${row.nome || ""} ${row.marca || ""}`.toUpperCase();
    return (
      /\b(CAFE|CAFÉ|NESCAFE|NESCA|COFFEE|CAPPUCCINO|SOLUVEL|SOLÚVEL)\b/.test(blob) &&
      !/\bCOLORA|ESM\b/.test(blob)
    );
  }

  function isBeerProduct(row) {
    const cat = String(row.categoria || "").toUpperCase();
    const blob = `${row.nome || ""} ${row.marca || ""} ${cat}`.toUpperCase();
    return (
      cat === "BEER" ||
      /\b(CERVEJA|CHOPP|BEER|LAGER|PILSEN|STOUT|IPA|CIDER|WINE|ALE)\b/.test(blob)
    );
  }

  /** Name-based catalog context (all partners). */
  function inferCatalogFromName(row) {
    const name = (row.nome || "").toUpperCase();
    if (isBeerProduct(row)) return "__BEER__";
    if (isCoffeeProduct(row)) return "__COFFEE__";
    if (/\bINTERNO\b|\bOB PROCOMFORT\b/.test(name)) return "SANPRO INTERNAL";
    if (/\bESM\b|ESMALTE/.test(name)) return "__NAIL__";
    if (/\bDSD\b|DESODORANT|\bDES\b|\bAE\b/.test(name)) return "__DEODORANT__";
    if (/\bABS\b|INTIMUS|PLENITUD/.test(name)) {
      if (/\bINTERNO\b/.test(name)) return "__TAMPON__";
      return "__SANITARY_PAD__";
    }
    if (/\bCD\b|\bCOND\b|SHAMPOO|\bSH\b/.test(name)) return "__HAIR_DEFAULT__";
    if (/\bADOCANTE\b/.test(name)) return "ADOCANTES SACARINA/SUCRALOSE";
    if (/\bBISC\b|BISCOITO/.test(name)) return "BISCOITO";
    if (/\bMASSA\b|MACARRAO|MACARRÃO|GALO_/.test(name)) return "MASSAS GALO E RENATA";
    return null;
  }

  function partnerCategoriaKey(row, partner) {
    if (partner === "okajima") {
      const normalized = normalizeOkajimaCategoria(row.categoria);
      if (normalized && normalized !== "-") return normalized;
      return null;
    }
    const cat = String(row.categoria || "").trim();
    if (cat && cat !== "-") return cat;
    return null;
  }

  function nestleBuilders() {
    const n = (row) => row.nome || "";
    const c = (row) => row.categoria || "";
    const coffee = (row) => buildCoffeeAttrs(row);
    const grocery = (row) =>
      buildLabeled(row, ["Product Type", "Packaging Type", "Pack Size"], [
        extractProductType(n(row), c(row)) || "Grocery",
        extractContainerType(n(row), c(row)) || "Pack",
        extractPackSize(n(row)),
      ]);
    return {
      GROC: (row) => (isCoffeeProduct(row) ? coffee(row) : grocery(row)),
      WIN: (row) =>
        buildLabeled(row, ["Product Type", "Pack Size", "Packaging Type"], [
          "Promotional pack",
          extractPackSize(n(row)),
          extractContainerType(n(row), c(row)) || "Pack",
        ]),
      RTD: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Flavor"], [
          "Ready to drink",
          extractVolume(n(row)),
          extractFlavorOrFeatures(n(row)),
        ]),
      CONF: (row) =>
        buildLabeled(row, ["Product Type", "Packaging Type", "Pack Size"], [
          firstNonEmpty(extractFlavorOrFeatures(n(row)), "Confectionery"),
          extractContainerType(n(row), c(row)) || "Pack",
          extractPackSize(n(row)),
        ]),
      PETC: (row) =>
        buildLabeled(row, ["Product Type", "Pack Size", "Packaging Type"], [
          "Pet food",
          extractPackSize(n(row)),
          extractContainerType(n(row), c(row)) || "Bag",
        ]),
      __COFFEE__: coffee,
      __BEER__: (row) => buildBeerAttrs(row),
    };
  }

  function deliziaBuilders() {
    const n = (row) => row.nome || "";
    const c = (row) => row.categoria || "";
    const groceryPack = (type) => (row) =>
      buildLabeled(row, ["Product Type", "Packaging Type", "Pack Size"], [
        type,
        extractContainerType(n(row), c(row)) || "Pack",
        extractPackSize(n(row)),
      ]);
    return {
      CONGELADOS: groceryPack("Frozen food"),
      LACTEOS: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Pack Size"], [
          "Dairy",
          extractVolume(n(row)),
          extractPackSize(n(row)),
        ]),
      BEBIDAS: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Packaging Type"], [
          extractProductType(n(row), c(row)) || "Beverage",
          extractVolume(n(row)),
          extractContainerType(n(row), c(row)) || "Bottle",
        ]),
      HELADERIA: (row) =>
        buildLabeled(row, ["Product Type", "Pack Size", "Flavor"], [
          "Ice cream",
          extractPackSize(n(row)),
          extractFlavorOrFeatures(n(row)),
        ]),
      "ALIMENTOS REFRIGERADOS": (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Packaging Type"], [
          "Refrigerated food",
          extractVolume(n(row)),
          extractContainerType(n(row), c(row)) || "Pack",
        ]),
      TERCEROS: (row) => buildFallbackAttrs(row),
      "PROGRAMAS SOCIALES": (row) => buildFallbackAttrs(row),
      "PROGRAMA SOCIAL": (row) => buildFallbackAttrs(row),
      CAMPAÑA: (row) => buildFallbackAttrs(row),
      "LOCK & LOCK": groceryPack("Houseware"),
      __BEER__: (row) => buildBeerAttrs(row),
      __COFFEE__: (row) => buildCoffeeAttrs(row),
    };
  }

  function lwcBuilders() {
    return {
      BEER: (row) => buildBeerAttrs(row),
      "Promotional Items": (row) =>
        buildLabeled(row, PILOT.fallback.labels, [
          "Promotional",
          extractVolume(row.nome || ""),
          extractPackOf(row.nome || ""),
        ]),
      __BEER__: (row) => buildBeerAttrs(row),
      __COFFEE__: (row) => buildCoffeeAttrs(row),
    };
  }

  function haleonBuilders() {
    const n = (row) => row.nome || "";
    return {
      HB: (row) =>
        buildLabeled(row, ["Product Type", "Product Volume", "Features"], [
          extractProductType(n(row), row.categoria) || "Personal care",
          extractVolume(n(row)),
          extractBenefits(n(row), row.categoria),
        ]),
      __DEODORANT__: OKAJIMA_BUILDERS.__DEODORANT__,
      __HAIR_DEFAULT__: OKAJIMA_BUILDERS.__HAIR_DEFAULT__,
    };
  }

  function mergeBuilders(...parts) {
    return Object.assign({}, ...parts);
  }

  const CATALOG_PARTNER_BUILDERS = {
    okajima: OKAJIMA_BUILDERS,
    nestle: mergeBuilders(OKAJIMA_BUILDERS, nestleBuilders()),
    delizia: mergeBuilders(OKAJIMA_BUILDERS, deliziaBuilders()),
    haleon: mergeBuilders(OKAJIMA_BUILDERS, haleonBuilders()),
    lwc: mergeBuilders(OKAJIMA_BUILDERS, lwcBuilders()),
    vilanova: OKAJIMA_BUILDERS,
  };

  function buildCatalogClassAttributes(row, partner = "okajima") {
    const builders = CATALOG_PARTNER_BUILDERS[partner] || CATALOG_PARTNER_BUILDERS.okajima;
    let key = partnerCategoriaKey(row, partner);
    if (partner === "nestle" && key === "GROC" && isCoffeeProduct(row)) key = "__COFFEE__";
    if (partner === "lwc" && isBeerProduct(row)) key = "__BEER__";
    if (key && builders[key]) return builders[key](row);
    key = inferCatalogFromName(row);
    if (key && builders[key]) return builders[key](row);
    return buildFallbackAttrs(row);
  }

  function buildOkajimaAttributes(row) {
    return buildCatalogClassAttributes(row, "okajima");
  }

  function formatVolumeForLogistics(vol) {
    const text = String(vol || "").trim();
    if (!text) return "";
    return text.replace(/\bL\b/g, "l").replace(/\bML\b/gi, "ml");
  }

  function containerTypeWord(name, cat) {
    const raw = extractContainerType(name, cat);
    if (!raw) return "";
    return raw.toLowerCase();
  }

  function normalizeLogisticsUnitToken(unit) {
    const t = String(unit || "")
      .trim()
      .toLowerCase();
    if (!t) return "";
    if (t === "lt" || t === "l") return "l";
    if (t === "ml") return "ml";
    if (t === "kg") return "kg";
    if (t === "g" || t === "gr") return "g";
    return t;
  }

  /** Split "1 L", "500ml", "8,5 kg" → amount + unit token (Figma separates 1 and l). */
  function parseVolumeParts(volumeStr) {
    const s = String(volumeStr || "").trim();
    if (!s) return { unitAmount: "", unitMeasure: "" };
    const glued = s.match(/^(\d+(?:[.,]\d+)?)(ml|kg|g|gr|l|lt)$/i);
    if (glued) {
      return {
        unitAmount: glued[1].replace(",", "."),
        unitMeasure: normalizeLogisticsUnitToken(glued[2]),
      };
    }
    const spaced = s.match(/^(\d+(?:[.,]\d+)?)\s+(.+)$/i);
    if (spaced) {
      return {
        unitAmount: spaced[1].replace(",", "."),
        unitMeasure: normalizeLogisticsUnitToken(spaced[2]),
      };
    }
    return { unitAmount: s.replace(",", "."), unitMeasure: "" };
  }

  function packQtyFromAttrValue(value) {
    const text = String(value ?? "").trim();
    if (!text || isMissingAttrValue(text)) return "";
    const packOf = text.match(/^pack\s+of\s+(\d+)/i);
    if (packOf) return packOf[1];
    const units = text.match(/^(\d+)\s+units?$/i);
    if (units) return units[1];
    const digits = text.match(/(\d+)/);
    return digits ? digits[1] : text;
  }

  function isContainerTypeLabel(label) {
    const key = normalizeVariantLabel(label);
    return (
      key === "container type" ||
      key === "packaging type" ||
      key === "package type" ||
      key === "packaging"
    );
  }

  /**
   * Figma 11985:59671 — pack qty, per-unit amount, UoM, container name.
   * @returns {{ packQty: string, unitAmount: string, unitMeasure: string, container: string }}
   */
  function resolvePackLogisticsParts(row) {
    const name = row?.nome || "";
    const cat = row?.categoria || row?.class_leaf || "";
    let packQty = "";
    let unitAmount = "";
    let unitMeasure = "";
    let container = "";

    for (let i = 1; i <= 3; i++) {
      const label = String(row[`attr_name_${i}`] ?? "").trim();
      const value = String(row[`attr_value_${i}`] ?? "").trim();
      if (!label || !value || isMissingAttrValue(value)) continue;
      if (isPackQuantityLabel(label)) {
        packQty = packQty || packQtyFromAttrValue(value);
      } else if (isUnitVolumeLabel(label)) {
        const parts = parseVolumeParts(formatVolumeForLogistics(value));
        unitAmount = unitAmount || parts.unitAmount;
        unitMeasure = unitMeasure || parts.unitMeasure;
      } else if (isContainerTypeLabel(label)) {
        container = container || value;
      }
    }

    const grid = parsePackGridFromName(name);
    if (grid) {
      packQty = packQty || grid.count;
      if (!unitAmount) {
        const parts = parseVolumeParts(formatVolumeForLogistics(grid.volume));
        unitAmount = parts.unitAmount || unitAmount;
        unitMeasure = unitMeasure || parts.unitMeasure;
      }
    }

    if (!packQty) {
      const fromName = extractPackOf(name);
      if (fromName && !isMissingAttrValue(fromName)) {
        packQty = packQtyFromAttrValue(fromName);
      }
    }

    if (!unitAmount) {
      const vol = formatVolumeForLogistics(extractVolume(name));
      if (vol) {
        const parts = parseVolumeParts(vol);
        unitAmount = parts.unitAmount;
        unitMeasure = unitMeasure || parts.unitMeasure;
      }
    }

    if (!container) {
      const inferred = containerTypeWord(name, cat);
      if (inferred) container = inferred;
    } else {
      container = String(container).trim().toLowerCase();
    }

    return { packQty, unitAmount, unitMeasure, container };
  }

  function formatContainerDescriptionFromParts(parts) {
    const packQty = String(parts?.packQty ?? "").trim();
    const unitAmount = String(parts?.unitAmount ?? "").trim();
    const unitMeasure = normalizeLogisticsUnitToken(parts?.unitMeasure);
    const container = String(parts?.container ?? "")
      .trim()
      .toLowerCase();

    const hasPack = Boolean(packQty);
    const hasUnit = Boolean(unitAmount);

    if (hasPack && hasUnit) {
      let line = `${packQty} × ${unitAmount}`;
      if (unitMeasure) line += ` ${unitMeasure}`;
      if (container) line += ` ${container}`;
      return line.trim();
    }
    if (hasPack) {
      if (unitMeasure && container) return `${packQty} × ${unitMeasure} ${container}`.trim();
      if (container) return `${packQty} ${container}`.trim();
      return packQty;
    }
    if (hasUnit) {
      let line = unitAmount;
      if (unitMeasure) line += ` ${unitMeasure}`;
      if (container) line += ` ${container}`;
      return line.trim();
    }
    if (container) return container;
    return "";
  }

  /** Single-line pack/container text for compact card (Figma 11985:59671). */
  function buildContainerDescription(row) {
    const formatted = formatContainerDescriptionFromParts(resolvePackLogisticsParts(row));
    if (formatted) return formatted;
    const name = row?.nome || "";
    const cat = row?.categoria || row?.class_leaf || "";
    const legacy = extractPackLegacy(name);
    if (legacy) return String(legacy).trim();
    return containerTypeWord(name, cat);
  }

  return {
    detectPilotClass,
    buildDynamicAttributes,
    buildVariantLevelAttributes,
    buildOkajimaAttributes,
    buildCatalogClassAttributes,
    buildContainerDescription,
    isMissingAttrValue,
    filterVisibleAttrs,
  };
})();
