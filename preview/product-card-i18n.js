/** Preview chrome + card copy — Portuguese / English (outside Figma TMS scope). */
const ProductCardI18n = (() => {
  const STORAGE_KEY = "bees-force-card-preview-lang";

  const ATTR_LABELS_PT = {
    "Container Type": "Tipo de recipiente",
    "Pack of": "Unidades por embalagem",
    "Beer Style": "Estilo de cerveja",
    "Coffee Type": "Tipo de café",
    "Packaging Type": "Tipo de embalagem",
    "Pack Size": "Unidades na embalagem",
    "Bean Type": "Tipo de grão",
    "Product Type": "Tipo de produto",
    "Product Volume": "Volume do produto",
    Fragrance: "Fragrância",
    Benefits: "Benefícios",
    Scent: "Aroma",
    Color: "Cor",
    "Pasta Type": "Tipo de massa",
    "Hair type": "Tipo de cabelo",
    Flavor: "Sabor",
    SPF: "FPS",
    "Skin type": "Tipo de pele",
    "Absorbency or Size": "Absorção ou tamanho",
    "Surface type": "Tipo de superfície",
    Features: "Características",
    "Age Group": "Faixa etária",
    Packaging: "Embalagem",
    Volume: "Volume",
    "Units per pack": "Unidades por embalagem",
    "Set of": "Kit com",
    "Single Serving Size": "Porção unitária",
    "Skin Type": "Tipo de pele",
    "Hair Type": "Tipo de cabelo",
    "Fragrance Type": "Tipo de fragrância",
    "Wine Type": "Tipo de vinho",
    "Vinegar Type": "Tipo de vinagre",
    "Vegetable Type": "Tipo de vegetal",
    Gender: "Gênero",
    "Grape Type": "Tipo de uva",
    Returnable: "Retornável",
    Size: "Tamanho",
    Pack: "Embalagem",
    Container: "Recipiente",
    ABV: "Teor alcoólico",
    Feature: "Característica",
    "Product type": "Tipo de produto",
  };

  /** Normalize workbook label spelling before map lookup (canonical English key). */
  const ATTR_LABEL_CANONICAL = {
    feature: "Feature",
    "product type": "Product type",
    "age group": "Age Group",
    "single serving size": "Single Serving Size",
    "pack size": "Pack Size",
    "pack of": "Pack of",
    "set of": "Set of",
    "fragrance type": "Fragrance Type",
    "product volume": "Product Volume",
    flavor: "Flavor",
    volume: "Volume",
  };

  const PT_PHRASE_PARTICLES = new Set(["da", "de", "do", "das", "dos", "e", "com", "para", "ao", "na"]);

  function formatPortugueseTitlePhrase(value) {
    return String(value)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word, index) => {
        const lower = word.toLocaleLowerCase("pt-BR");
        if (index > 0 && PT_PHRASE_PARTICLES.has(lower)) return lower;
        return lower.charAt(0).toLocaleUpperCase("pt-BR") + lower.slice(1);
      })
      .join(" ");
  }

  function normalizeMetricUnits(value) {
    let v = String(value ?? "").trim();
    if (!v) return v;
    v = v.replace(/^(\d+(?:[.,]\d+)?)\s*ML$/i, (_, n) => `${n.replace(",", ".")} ml`);
    v = v.replace(/^(\d+(?:[.,]\d+)?)\s*G$/i, (_, n) => `${n.replace(",", ".")} g`);
    v = v.replace(/^(\d+(?:[.,]\d+)?)\s*KG$/i, (_, n) => `${n.replace(",", ".")} kg`);
    v = v.replace(/^(\d+(?:[.,]\d+)?)\s*L$/i, (_, n) => `${n.replace(",", ".")} L`);
    return v;
  }

  const VALUE_PT = {
    Aerosol: "Aerosol",
    Bottle: "Garrafa",
    Can: "Lata",
    Bar: "Barra",
    Sachet: "Sachê",
    Concentrate: "Concentrado",
    Refill: "Refil",
    Jar: "Pote",
    Pack: "Pacote",
    Unit: "Unidade",
    Absorbent: "Absorvente",
    Deodorant: "Desodorante",
    Shampoo: "Shampoo",
    Conditioner: "Condicionador",
    "Fabric softener": "Amaciante",
    "Hair color": "Coloração",
    "Nail polish": "Esmalte",
    "Instant coffee": "Café solúvel",
    Ground: "Café moído",
    "Whole bean": "Café em grão",
    Cappuccino: "Cappuccino",
    Baby: "Bebê",
    Child: "Infantil",
    Adult: "Adulto",
    Teen: "Adolescente",
    Child: "Criança",
    "First aid": "Primeiros socorros",
    Sweetener: "Adoçante",
    Mini: "Mini",
    Medio: "Médio",
    Super: "Super",
    Giga: "Giga",
    Suave: "Suave",
    Red: "Vermelho",
    White: "Branco",
    Rosé: "Rosé",
    Sparkling: "Espumante",
    Sweet: "Suave",
    Dry: "Seco",
    "Red wine vinegar": "Vinagre de vinho tinto",
    "White wine vinegar": "Vinagre de vinho branco",
    Balsamic: "Balsâmico",
    "Apple cider vinegar": "Vinagre de maçã",
    "Alcohol vinegar": "Vinagre de álcool",
    "Wine vinegar": "Vinagre de vinho",
    Female: "Feminino",
    Male: "Masculino",
    Kids: "Infantil",
    Unisex: "Unissex",
    Oily: "Oleosa",
    Combination: "Mista",
    Sensitive: "Sensível",
    Normal: "Normal",
    Straight: "Liso",
    Wavy: "Ondulado",
    Colored: "Colorido",
    Returnable: "Retornável",
    Disposable: "Descartável",
    Hyper: "Hiper",
    Mega: "Mega",
    Whiskey: "Uísque",
    Whisky: "Uísque",
    Chocolate: "Chocolate",
    Morango: "Morango",
    Limão: "Limão",
    Laranja: "Laranja",
    Baunilha: "Baunilha",
    Damasco: "Damasco",
    Cacau: "Cacau",
    Banana: "Banana",
    Canela: "Canela",
    Milho: "Milho",
    Churrasco: "Churrasco",
    Hortela: "Hortelã",
    Coco: "Coco",
    Lavanda: "Lavanda",
    Menta: "Menta",
    Algodao: "Algodão",
    Manga: "Manga",
    Melancia: "Melancia",
    Brigadeiro: "Brigadeiro",
    Verde: "Verde",
    Azul: "Azul",
    Roxo: "Roxo",
    Amarelo: "Amarelo",
    Bege: "Bege",
    Purple: "Roxo",
    Pink: "Rosa",
    Green: "Verde",
    Blue: "Azul",
    Yellow: "Amarelo",
    Orange: "Laranja",
    Brown: "Marrom",
    Grey: "Cinza",
    Gray: "Cinza",
    Ervilha: "Ervilha",
    Palmito: "Palmito",
    Azeitona: "Azeitona",
    Pepino: "Pepino",
    Seleta: "Seleta",
    Mista: "Mista",
    Legumes: "Legumes",
    Tomate: "Tomate",
    Whitening: "Clareador",
    Cabernet: "Cabernet",
    Malbec: "Malbec",
    Merlot: "Merlot",
    Pinot: "Pinot",
    Chardonnay: "Chardonnay",
    Sauvignon: "Sauvignon",
    Tannat: "Tannat",
    Moscatel: "Moscatel",
    Tempranillo: "Tempranillo",
    Syrah: "Syrah",
    Carmenere: "Carménère",
    Soft: "Macio",
    Standard: "Padrão",
    Overnight: "Noturna",
    Antibac: "Antibacteriano",
    Internal: "Interno",
    Wingless: "Sem abas",
    "With wings": "Com abas",
    Instant: "Instantâneo",
    Mild: "Suave",
    Inspiracao: "Inspiração",
    "Herbal Natural Inspiracao": "Herbal natural inspiração",
    "Brisa Da Primavera": "Brisa da primavera",
    "Brisa Da Praia": "Brisa da praia",
    "Paixão Sedutora": "Paixão sedutora",
    "Toque De Carinho": "Toque de carinho",
    "Colinho Da Vovo": "Colinho da vovó",
  };

  /** English display when catalog values are Portuguese (structural attrs only). */
  const VALUE_EN = {
    Instantâneo: "Instant",
    Invisível: "Invisible",
    "Sem perfume": "Unscented",
  };

  /** When the same English token maps differently by attribute (ex. Red wine vs color). */
  const ATTR_VALUE_BY_LABEL_PT = {
    "Wine Type": {
      Red: "Tinto",
      White: "Branco",
      Rosé: "Rosé",
      Sparkling: "Espumante",
      Sweet: "Suave",
      Dry: "Seco",
    },
    "Skin Type": {
      Dry: "Seca",
      Oily: "Oleosa",
      Combination: "Mista",
      Sensitive: "Sensível",
      Normal: "Normal",
    },
    "Hair Type": {
      Curly: "Cacheado",
      Straight: "Liso",
      Wavy: "Ondulado",
      Colored: "Colorido",
    },
    Feature: {
      Soft: "Macio",
      Standard: "Padrão",
      Dry: "Seca",
      Overnight: "Noturna",
      Antibac: "Antibacteriano",
    },
    "Product type": {
      "With wings": "Com abas",
      Wingless: "Sem abas",
      Internal: "Interno",
    },
    "Pasta Type": {
      Instantâneo: "Instantâneo",
      Suave: "Suave",
    },
    Size: {
      Grandinho: "Grandinho",
    },
  };

  const ATTR_VALUE_BY_LABEL_EN = {
    "Pasta Type": {
      Instantâneo: "Instant",
      Suave: "Mild",
    },
    Size: {
      Grandinho: "Toddler",
    },
    "Skin Type": {
      Dry: "Dry",
      Sensitive: "Sensitive",
    },
  };

  /** Okajima catalog-card attribute values (proposal A) — PT display */
  const OKAJIMA_VALUE_PT = {
    Household: "Uso doméstico",
    "Skin care": "Cuidados com a pele",
    Mouthwash: "Enxaguante bucal",
    Antiseptic: "Antisséptico",
    "Body wash": "Sabonete líquido",
    "Hair treatment": "Tratamento capilar",
    "Baby hair care": "Cuidados com cabelo infantil",
    "Curl activator": "Ativador de cachos",
    "Dry pasta": "Massa seca",
    Alfabeto: "Alfabeto",
    Argola: "Argola",
    "Kids hair care": "Cuidados com cabelo infantil",
    Cologne: "Colônia",
    "Body spray": "Body spray",
    "Hair mask": "Máscara capilar",
    "Hair straightening kit": "Kit alisamento",
    "Surface cleaner": "Limpador de superfícies",
    Toothbrush: "Escova dental",
    "Styling gel": "Gel modelador",
    "Hair gel": "Gel capilar",
    Biscuit: "Biscoito",
    "Panty liner": "Protetor diário",
    "Insect repellent": "Repelente",
    "Kids conditioner": "Condicionador infantil",
    "Baby care": "Cuidados com bebê",
    "Temporary color": "Coloração temporária",
    "Sanitary napkin": "Absorvente externo",
    Tampon: "Absorvente interno",
    "Liquid sweetener": "Adoçante líquido",
    "Stevia sweetener": "Adoçante stevia",
    "Sucralose sweetener": "Adoçante sucralose",
    "Erythritol sweetener": "Adoçante eritritol",
    "Xylitol sweetener": "Adoçante xilitol",
    "Soft bristles": "Cerdas macias",
    "Medium bristles": "Cerdas médias",
    "Compact head": "Cabeça compacta",
    "Manual brush": "Escova manual",
    "Alcohol-free": "Sem álcool",
    "Oily skin": "Pele oleosa",
    "Fair skin": "Pele clara",
    "Deep skin": "Pele morena",
    Aluminum: "Alumínio",
    "Stainless steel": "Aço inox",
    "Multi-surface": "Multi-superfície",
    Metal: "Metal",
    "Fine straight": "Lisos finos",
    Curly: "Cacheados",
    Standard: "Padrão",
    Medium: "Médio",
    Large: "Grande",
    Long: "Longo",
    Kit: "Kit",
    Classic: "Clássico",
    Fresh: "Fresco",
    Azul: "Azul",
    Rosa: "Rosa",
    Preto: "Preto",
    Branco: "Branco",
    Grocery: "Mercearia",
    "Promotional pack": "Embalagem promocional",
    "Ready to drink": "Pronto para beber",
    Confectionery: "Confeitaria",
    "Pet food": "Ração pet",
    "Frozen food": "Alimento congelado",
    Dairy: "Laticínio",
    Beverage: "Bebida",
    "Ice cream": "Sorvete",
    "Refrigerated food": "Alimento refrigerado",
    Houseware: "Utilidades domésticas",
    Promotional: "Promocional",
    "Personal care": "Cuidados pessoais",
  };

  const MESSAGES = {
    en: {
      langSwitchLabel: "Preview language",
      langPt: "Português",
      langEn: "English",
      soldBy: "Sold by",
      stock: "Stock",
      searchProducts: "Search products",
      quantity: "Quantity",
      decrease: "Decrease",
      increase: "Increase",
      remove: "Remove",
      promoLimits: "Starts at 1. Maximum 10.",
      unitSuffix: "unit",
      lastPurchase: (n, d) => `${n} purchased ${d} day${d === 1 ? "" : "s"} ago`,
      stockUnits: (n) => `${n} units`,
      tabOkajima: "Okajima portfolio",
      tabNestlePhilippines: "Nestlé Philippines",
      tabDelizia: "Delizia",
      tabHaleon: "Haleon",
      tabLwc: "LWC",
      tabVilanova: "Vila Nova Atacado",
      tabGama: "Distribuidora Gama",
      tabDonizete: "Donizete",
      tabStandard: "Figma sample",
      tabVariant: "Variant selector",
      variantTrayTitle: "Variant",
      variantTrayClose: "Close variant list",
      productImageOpen: "View product image full screen",
      productImageFullscreen: "Product image",
      productImageClose: "Close",
      variantDropdownAria: "Choose variant",
      tabPromo: "Promotion",
      tabWasm: "KMM Wasm",
      pageTitle: "BEES Force — new product card",
      pageSubtitle: "Static preview · Figma node 11698:32391 · no Wasm build required",
      pageHint: "Run serve.command in this folder · ",
      linkCompraAgora: "Compra Agora catalog →",
      linkNestlePhilippines: "Nestlé Philippines catalog →",
      linkDelizia: "Delizia catalog →",
      linkHaleon: "Haleon catalog →",
      linkLwc: "LWC catalog →",
      linkDonizeteForceFlow: "Donizete — full Force flow (PED tasks → catalog) →",
      linkVilanovaForceFlow: "Vila Nova — full Force flow (tasks → catalog) →",
      linkGamaForceFlow: "Gama — full Force flow (PED → catalog) →",
      linkOkajima: "← Okajima portfolio",
      mobileFrame: "Mobile preview frame",
      a11yFontTitle: "Font size (device simulation)",
      a11yFontHint:
        "Like system text size on iOS/Android. Scales all type inside the phone frame proportionally; chrome outside the frame stays fixed.",
      a11yFontLabel: "Text scale",
      a11yFontSlider: "Font scale for mobile preview",
      a11yFontDecrease: "Decrease font scale",
      a11yFontIncrease: "Increase font scale",
      a11yFontSmall: "Small",
      a11yFontDefault: "Default",
      a11yFontLarge: "Large",
      a11yFontReset: "Reset to 100%",
      compraTitle: "Compra Agora — product list",
      compraSubtitle:
        "Catalog compra-agora-produtos.csv · same card layout as Figma 11698:32391",
      compraHint: " · serve this folder with serve.command",
      okajimaStatus: "Okajima · product list",
      nestleStatus: "Nestlé Philippines · product list",
      nestleTitle: "Nestlé Philippines — product list",
      nestleSubtitle:
        "Catalog nestle-philippines-portfolio-produtos.csv (wh_am · Nestlé Philippines Inc 1P) · Figma 11698:32391",
      nestleHint: " · serve this folder with serve.command",
      deliziaStatus: "Delizia · product list",
      deliziaTitle: "Delizia — product list",
      deliziaSubtitle:
        "Catalog delizia-portfolio-produtos.csv (wh_am · Delizia BO 3P) · Figma 11698:32391",
      deliziaHint: " · serve this folder with serve.command",
      haleonStatus: "Haleon · product list",
      haleonTitle: "Haleon — product list",
      haleonSubtitle:
        "Catalog haleon-portfolio-produtos.csv (wh_am · Haleon Brasil Distribuidora) · Figma 11698:32391",
      haleonHint: " · serve this folder with serve.command",
      lwcStatus: "LWC · product list",
      lwcTitle: "LWC — product list",
      lwcSubtitle:
        "Catalog lwc-portfolio-produtos.csv (wh_am · LWC GB 3P) · Figma 11698:32391",
      lwcHint: " · serve this folder with serve.command",
      vilanovaStatus: "Vila Nova Atacado · product list",
      vilanovaVariantTitle: "Vila Nova — variant-level attributes",
      vilanovaVariantSubtitle:
        "Editable vila-nova-produtos-editable-attrs.xlsx · variant-level attribute labels on the card",
      vilanovaVariantStatus: "Vila Nova · variant attributes (workbook)",
      vilanovaVariantHint: " · run serve.command in vila-nova-variant-attrs",
      gamaVariantTitle: "Gama — variant-level attributes",
      gamaVariantSubtitle:
        "gama-produtos-editable-attrs.xlsx · catalog_eligible (~2k SKUs) · Isthmus guest scrape + BEES taxonomy",
      gamaVariantStatus: "Distribuidora Gama · variant attributes (taxonomy workbook)",
      gamaVariantHint: " · run serve.command in gama-variant-attrs",
      disclaimerGamaVariant:
        "Isthmus busca-avancada scrape (~7k SKUs) · taxonomy crosswalk · gama-produtos-editable-attrs.xlsx. Prices estimated from category and pack size (illustrative; not live Gama quotes). Stock and Task tags are illustrative.",
      toolbarShowcaseGama: (shown, total) =>
        `Showcase ${shown} SKUs · ${total} in portfolio · type to search`,
      donizeteVariantTitle: "Donizete — variant-level attributes",
      donizeteVariantSubtitle:
        "donizete-produtos-editable-attrs.xlsx · catalog_eligible (alta + taxonomy PASS) · variant attrs on the card",
      donizeteVariantStatus: "Donizete · variant attributes (taxonomy workbook)",
      donizeteVariantHint: " · run serve.command in donizete-variant-attrs",
      toolbarShowcaseDonizete: (shown, total) =>
        `Showcase ${shown} SKUs · ${total} in catalog · type to search`,
      disclaimerDonizeteVariant:
        "Donizete site scrape + taxonomy crosswalk · donizete-produtos-editable-attrs.xlsx · EAN synthesized as DZ-{codigo} when missing. Prices estimated from category and pack size. Task tags appear only on PED program SKUs in the catalog.",
      partnerSelectLabel: "Partner catalog",
      partnerActiveLabel: "Active partner:",
      cardLayoutLabel: "Card layout",
      cardLayoutAttrsGrid: "With attributes",
      cardLayoutCompact: "New card (Figma)",
      logisticsSellerLabel: "Seller",
      compactFieldsTitle: "Card fields (Figma)",
      compactFieldsHint:
        "Image, product name, and price are always shown. Other fields apply only in the new card layout.",
      compactField_sku: "Product ID (SKU)",
      compactField_ean: "EAN",
      compactField_pack: "Pack",
      compactField_seller: "Seller",
      compactField_taskBadge: "Task tag",
      compactField_commercialDeals: "Commercial tags",
      compactField_quantifier: "Quantity picker",
      compactField_stock: "Stock",
      compactField_lastPurchase: "Last purchase",
      variantShellTitle: "Force — unified product card preview",
      variantShellSubtitle:
        "Partner selector · PED flow (tasks → catalog) or showcase/labs per preview/partner-manifest.json",
      shellBootLoading: "Loading preview…",
      variantShellStatus: "Partner shell · no catalog rows",
      variantShellHint: " · run serve.command in variant-attrs-shell",
      linkVariantShellFlow: "Partner shell — full Force flow (PED → catalog) →",
      disclaimerVariantShell:
        "Empty catalog placeholder. Export a partner CSV (confidence alta) and run scripts/build-catalog-embed.py, or fork this folder per skills/partner-catalog-variant-attrs. PED tasks are demo SKUs only.",
      toolbarShowcaseVariantShell: (shown, total) =>
        `Showcase ${shown} SKUs · ${total} in catalog · type to search`,
      disclaimerVilanovaVariant:
        "vila-nova-produtos-editable-attrs.xlsx (manual variant attributes) · labels and values merged into vila-nova-portfolio-produtos.csv on import · empty slots fall back to name inference. Prices are estimated from category, brand, and pack size (public atacado benchmarks; not live Vila Nova quotes). Task tag appears only on PED program EANs in the catalog.",
      compraStatus: "Compra Agora · product list",
      wasmStatus: "Wasm instructions",
      disclaimerOkajima:
        "Okajima partner CSV · catalog-class attribute labels (categoria proposal) · values parsed from product names. Prices, stock, and Task tags are illustrative.",
      disclaimerNestle:
        "Nestlé PH export from Databricks (dim_items) · catalog-class attribute labels by partner categoria (GROC, RTD, …) · values from product name. Prices, stock, and Task tags are illustrative.",
      disclaimerDelizia:
        "Delizia Bolivia export from Databricks (dim_items) · catalog-class attribute labels by partner categoria · values from product name. Prices, stock, and Task tags are illustrative.",
      disclaimerHaleon:
        "Haleon Brazil vendor catalog from Databricks — catalog-class preview attrs · values from product name. Most Haleon GMV may flow via distributors (e.g. Okajima).",
      disclaimerLwc:
        "LWC UK export from Databricks (dim_items) · catalog-class labels (beer + name inference) · illustrative prices, stock, and Task tags.",
      disclaimerVilanova:
        "Vila Nova Atacado BR export from Databricks (dim_items) · catalog-class attrs by product name inference · illustrative prices, stock, and Task tags.",
      disclaimerCompra:
        "Compra Agora export · prices, stock, and Task tags are illustrative. Images load from compra-agora.com when available.",
      csvError: (msg) => `Could not load CSV: ${msg}. Serve via http.server (not file://).`,
      toolbarShowing: (shown, total) => `Showing ${shown} of ${total} SKUs`,
      toolbarShowcase: (shown, total) => `Showcase ${shown} SKUs · ${total} in catalog · type to search`,
      toolbarShowcaseOkajima: (shown, total) => `Showcase ${shown} SKUs · ${total} in portfolio · type to search`,
      toolbarShowcaseNestle: (shown, total) => `Showcase ${shown} SKUs · ${total} in portfolio · type to search`,
      toolbarShowcaseDelizia: (shown, total) => `Showcase ${shown} SKUs · ${total} in portfolio · type to search`,
      toolbarShowcaseHaleon: (shown, total) => `Showcase ${shown} SKUs · ${total} in portfolio · type to search`,
      toolbarShowcaseLwc: (shown, total) => `Showcase ${shown} SKUs · ${total} in portfolio · type to search`,
      toolbarShowcaseVilanova: (shown, total) => `Showcase ${shown} SKUs · ${total} in portfolio · type to search`,
      searchPlaceholderOkajima: "Search name, EAN, brand…",
      searchPlaceholderCompra: "Search name, SKU, EAN…",
      scenarioStandard: "Figma reference",
      scenarioVariant: "Variant exploration",
      scenarioPromo: "Promotion tags",
      wasmAsideTitle: "KMM hi‑fi (Wasm)",
      wasmAsideP1: "If localhost Wasm works on your machine:",
      wasmAsideLi1: "Run mobile/V2/scripts/run-mobile-preview.sh --dist",
      wasmAsideLi2: "Open localhost:8080/index.html",
      wasmAsideMuted: "This static page is the supported fallback when Gradle or fonts fail.",
      tagPointsOffer: "Points offer",
      tagReturnable: "Returnable",
      tagTask: "Task",
      paginationNav: "Catalog pagination",
      paginationPrev: "Previous page",
      paginationNext: "Next page",
      paginationRange: (start, end, total) => `${start} - ${end} of ${total}`,
      paginationPageOf: (page, pages) => `${page} of ${pages}`,
      toolbarCatalogPaginated: (listed, total) => `${listed} SKUs · ${total} in catalog`,
    },
    pt: {
      langSwitchLabel: "Idioma do preview",
      langPt: "Português",
      langEn: "English",
      soldBy: "Vendido por",
      stock: "Estoque",
      searchProducts: "Buscar produtos",
      quantity: "Quantidade",
      decrease: "Diminuir",
      increase: "Aumentar",
      remove: "Remover",
      promoLimits: "A partir de 1. Máximo 10.",
      unitSuffix: "unidade",
      lastPurchase: (n, d) => `${n} comprados há ${d} dia${d === 1 ? "" : "s"}`,
      stockUnits: (n) => `${n} unidades`,
      tabOkajima: "Portfólio Okajima",
      tabNestlePhilippines: "Nestlé Filipinas",
      tabDelizia: "Delizia",
      tabHaleon: "Haleon",
      tabLwc: "LWC",
      tabVilanova: "Vila Nova Atacado",
      tabGama: "Distribuidora Gama",
      tabDonizete: "Donizete",
      tabStandard: "Amostra Figma",
      tabVariant: "Seletor de variante",
      variantTrayTitle: "Variante",
      variantTrayClose: "Fechar lista de variantes",
      productImageOpen: "Ver foto do produto em tela cheia",
      productImageFullscreen: "Foto do produto",
      productImageClose: "Fechar",
      variantDropdownAria: "Escolher variante",
      tabPromo: "Promoção",
      tabWasm: "KMM Wasm",
      pageTitle: "BEES Force — novo card de produto",
      pageSubtitle: "Preview estático · Figma 11698:32391 · sem build Wasm",
      pageHint: "Execute serve.command nesta pasta · ",
      linkCompraAgora: "Catálogo Compra Agora →",
      linkNestlePhilippines: "Catálogo Nestlé Filipinas →",
      linkDelizia: "Catálogo Delizia →",
      linkHaleon: "Catálogo Haleon →",
      linkLwc: "Catálogo LWC →",
      linkDonizeteForceFlow: "Donizete — fluxo Force completo (PED → catálogo) →",
      linkVilanovaForceFlow: "Vila Nova — fluxo Force completo (tarefas → catálogo) →",
      linkGamaForceFlow: "Gama — fluxo Force completo (PED → catálogo) →",
      linkOkajima: "← Portfólio Okajima (catalog-class)",
      mobileFrame: "Frame mobile do preview",
      a11yFontTitle: "Tamanho de fonte (simulação do celular)",
      a11yFontHint:
        "Como o ajuste de texto do sistema no iOS/Android. Escala toda a tipografia dentro do frame do celular na mesma proporção; o restante da página não muda.",
      a11yFontLabel: "Escala de texto",
      a11yFontSlider: "Escala de fonte do preview mobile",
      a11yFontDecrease: "Diminuir escala de fonte",
      a11yFontIncrease: "Aumentar escala de fonte",
      a11yFontSmall: "Pequeno",
      a11yFontDefault: "Padrão",
      a11yFontLarge: "Grande",
      a11yFontReset: "Voltar para 100%",
      compraTitle: "Compra Agora — lista de produtos",
      compraSubtitle:
        "Catálogo compra-agora-produtos.csv · mesmo layout do Figma 11698:32391",
      compraHint: " · sirva esta pasta com serve.command",
      okajimaStatus: "Okajima · lista de produtos",
      nestleStatus: "Nestlé Filipinas · lista de produtos",
      nestleTitle: "Nestlé Filipinas — lista de produtos",
      nestleSubtitle:
        "Catálogo nestle-philippines-portfolio-produtos.csv (wh_am · Nestlé Philippines Inc 1P) · Figma 11698:32391",
      nestleHint: " · sirva esta pasta com serve.command",
      deliziaStatus: "Delizia · lista de produtos",
      deliziaTitle: "Delizia — lista de produtos",
      deliziaSubtitle:
        "Catálogo delizia-portfolio-produtos.csv (wh_am · Delizia BO) · Figma 11698:32391",
      deliziaHint: " · sirva esta pasta com serve.command",
      haleonStatus: "Haleon · lista de produtos",
      haleonTitle: "Haleon — lista de produtos",
      haleonSubtitle:
        "Catálogo haleon-portfolio-produtos.csv (wh_am · Haleon Brasil Distribuidora) · Figma 11698:32391",
      haleonHint: " · sirva esta pasta com serve.command",
      lwcStatus: "LWC · lista de produtos",
      lwcTitle: "LWC — lista de produtos",
      lwcSubtitle:
        "Catálogo lwc-portfolio-produtos.csv (wh_am · LWC GB) · Figma 11698:32391",
      lwcHint: " · sirva esta pasta com serve.command",
      vilanovaStatus: "Vila Nova Atacado · lista de produtos",
      vilanovaVariantTitle: "Vila Nova — atributos no nível da variante",
      vilanovaVariantSubtitle:
        "Planilha vila-nova-produtos-editable-attrs.xlsx · atributos por variante no card",
      vilanovaVariantStatus: "Vila Nova · atributos por variante (planilha)",
      vilanovaVariantHint: " · execute serve.command em vila-nova-variant-attrs",
      gamaVariantTitle: "Gama — atributos no nível da variante",
      gamaVariantSubtitle:
        "gama-produtos-editable-attrs.xlsx · catalog_eligible (~2k SKUs) · scrape Isthmus + taxonomia BEES",
      gamaVariantStatus: "Distribuidora Gama · atributos por variante (planilha taxonomia)",
      gamaVariantHint: " · execute serve.command em gama-variant-attrs",
      disclaimerGamaVariant:
        "Scrape busca-avancada Isthmus (~7k SKUs) · crosswalk taxonomia · gama-produtos-editable-attrs.xlsx. Preços estimados por categoria/embalagem (ilustrativo; não é cotação Gama). Estoque e tags Task são ilustrativos.",
      toolbarShowcaseGama: (shown, total) =>
        `Amostra ${shown} SKUs · ${total} no portfólio · digite para buscar`,
      donizeteVariantTitle: "Donizete — atributos no nível da variante",
      donizeteVariantSubtitle:
        "Planilha donizete-produtos-editable-attrs.xlsx · alta + taxonomia PASS · até 3 atributos por folha",
      donizeteVariantStatus: "Donizete · atributos por variante (planilha taxonomia)",
      donizeteVariantHint: " · execute serve.command em donizete-variant-attrs",
      toolbarShowcaseDonizete: (shown, total) =>
        `Amostra ${shown} SKUs · ${total} no catálogo · digite para buscar`,
      disclaimerDonizeteVariant:
        "Scrape do site Donizete + cruzamento com taxonomia · donizete-produtos-editable-attrs.xlsx · EAN sintético DZ-{código} quando ausente. Preços estimados por categoria e embalagem. Tag de tarefa só nos SKUs dos programas PED no catálogo.",
      partnerSelectLabel: "Catálogo do parceiro",
      cardLayoutLabel: "Layout do card",
      cardLayoutAttrsGrid: "Com atributos",
      cardLayoutCompact: "Card novo (Figma)",
      logisticsSellerLabel: "Fornecedor",
      compactFieldsTitle: "Campos do card (Figma)",
      compactFieldsHint:
        "Imagem, nome do produto e preço ficam sempre visíveis. Os demais campos valem só no layout Card novo (Figma).",
      compactField_sku: "ID do produto (SKU)",
      compactField_ean: "EAN",
      compactField_pack: "Embalagem (pack)",
      compactField_seller: "Fornecedor",
      compactField_taskBadge: "Tag de tarefa",
      compactField_commercialDeals: "Tags comerciais",
      compactField_quantifier: "Seletor de quantidade",
      compactField_stock: "Estoque",
      compactField_lastPurchase: "Última compra",
      partnerActiveLabel: "Parceiro ativo:",
      variantShellTitle: "Force — preview unificado do card de produto",
      variantShellSubtitle:
        "Seletor de parceiro · fluxo PED (tarefas → catálogo) ou showcase/labs conforme preview/partner-manifest.json",
      shellBootLoading: "Carregando preview…",
      variantShellStatus: "Shell parceiro · sem linhas no catálogo",
      variantShellHint: " · execute serve.command em variant-attrs-shell",
      linkVariantShellFlow: "Shell parceiro — fluxo Force (PED → catálogo) →",
      disclaimerVariantShell:
        "Catálogo vazio (placeholder). Exporte o CSV do parceiro (confiança alta) e rode scripts/build-catalog-embed.py, ou duplique esta pasta conforme skills/partner-catalog-variant-attrs. Tarefas PED usam SKUs demo.",
      toolbarShowcaseVariantShell: (shown, total) =>
        `Amostra ${shown} SKUs · ${total} no catálogo · digite para buscar`,
      disclaimerVilanovaVariant:
        "Planilha vila-nova-produtos-editable-attrs.xlsx (atributos manuais por variante) · rótulos e valores incorporados ao vila-nova-portfolio-produtos.csv na importação · slots vazios usam inferência pelo nome. Preços estimados por categoria, marca e embalagem (referência atacado público; não é cotação Vila Nova). Tag de tarefa só nos EANs dos programas PED no catálogo.",
      compraStatus: "Compra Agora · lista de produtos",
      wasmStatus: "Instruções Wasm",
      disclaimerOkajima:
        "CSV parceiro Okajima · rótulos de atributos por classe de catálogo (proposta categoria) · valores inferidos do nome do produto. Preços, estoque e tags Task são ilustrativos.",
      disclaimerNestle:
        "Export Nestlé PH (dim_items) · rótulos por categoria do parceiro (GROC, RTD, …) · valores inferidos do nome. Preços, estoque e tags Task são ilustrativos.",
      disclaimerDelizia:
        "Export Delizia Bolívia (dim_items) · rótulos por categoria do parceiro · valores inferidos do nome. Preços, estoque e tags Task são ilustrativos.",
      disclaimerHaleon:
        "Catálogo Haleon BR no warehouse · atributos de classe (preview) · valores inferidos do nome. GMV Haleon pode passar por distribuidores.",
      disclaimerLwc:
        "Export LWC UK (dim_items) · rótulos cerveja + inferência por nome · preços, estoque e tags Task ilustrativos.",
      disclaimerVilanova:
        "Export Vila Nova Atacado BR (dim_items) · atributos por inferência do nome · preços, estoque e tags Task ilustrativos.",
      disclaimerCompra:
        "Export Compra Agora · preços, estoque e tags Task são ilustrativos. Imagens vêm de compra-agora.com quando disponíveis.",
      csvError: (msg) => `Não foi possível carregar o CSV: ${msg}. Use http.server (não file://).`,
      toolbarShowing: (shown, total) => `Exibindo ${shown} de ${total} SKUs`,
      toolbarShowcase: (shown, total) => `Amostra ${shown} SKUs · ${total} no catálogo · digite para buscar`,
      toolbarShowcaseOkajima: (shown, total) => `Amostra ${shown} SKUs · ${total} no portfólio · digite para buscar`,
      toolbarShowcaseNestle: (shown, total) => `Amostra ${shown} SKUs · ${total} no portfólio · digite para buscar`,
      toolbarShowcaseDelizia: (shown, total) => `Amostra ${shown} SKUs · ${total} no portfólio · digite para buscar`,
      toolbarShowcaseHaleon: (shown, total) => `Amostra ${shown} SKUs · ${total} no portfólio · digite para buscar`,
      toolbarShowcaseLwc: (shown, total) => `Amostra ${shown} SKUs · ${total} no portfólio · digite para buscar`,
      toolbarShowcaseVilanova: (shown, total) => `Amostra ${shown} SKUs · ${total} no portfólio · digite para buscar`,
      searchPlaceholderOkajima: "Buscar nome, EAN, marca…",
      searchPlaceholderCompra: "Buscar nome, SKU, EAN…",
      scenarioStandard: "Referência Figma",
      scenarioVariant: "Exploração de variante",
      scenarioPromo: "Tags de promoção",
      wasmAsideTitle: "KMM hi‑fi (Wasm)",
      wasmAsideP1: "Se o Wasm local funcionar na sua máquina:",
      wasmAsideLi1: "Execute mobile/V2/scripts/run-mobile-preview.sh --dist",
      wasmAsideLi2: "Abra localhost:8080/index.html",
      wasmAsideMuted: "Esta página estática é o fallback quando Gradle ou fontes falham.",
      tagPointsOffer: "Oferta de pontos",
      tagReturnable: "Retornável",
      tagTask: "Tarefa",
      paginationNav: "Paginação do catálogo",
      paginationPrev: "Página anterior",
      paginationNext: "Próxima página",
      paginationRange: (start, end, total) => `${start} - ${end} de ${total}`,
      paginationPageOf: (page, pages) => `${page} de ${pages}`,
      toolbarCatalogPaginated: (listed, total) => `${listed} SKUs · ${total} no catálogo`,
    },
  };

  function getLang() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "pt" || stored === "en") return stored;
    const htmlLang = document.documentElement.lang?.toLowerCase() || "";
    if (htmlLang.startsWith("pt")) return "pt";
    return "en";
  }

  function setLang(lang) {
    if (lang !== "pt" && lang !== "en") return;
    localStorage.setItem(STORAGE_KEY, lang);
  }

  function t(key) {
    const lang = getLang();
    return MESSAGES[lang][key] ?? MESSAGES.en[key] ?? key;
  }

  function canonicalAttrLabel(label) {
    const key = String(label ?? "").trim();
    if (!key) return key;
    const canonical = ATTR_LABEL_CANONICAL[key.toLowerCase()];
    return canonical ?? key;
  }

  function localizeAttrLabel(label) {
    const canonical = canonicalAttrLabel(label);
    if (getLang() === "en") return canonical;
    return ATTR_LABELS_PT[canonical] ?? ATTR_LABELS_PT[label] ?? label;
  }

  const PACK_QUANTITY_LABELS = new Set(["Pack of", "Units per pack", "Set of", "Pack Size"]);

  /** Pack count only — label already names the dimension (Pack of / Units per pack). */
  /** Product-name inference often returns English "units" — normalize for PT display. */
  function normalizeUnitPhrase(value) {
    const v = String(value).trim();
    if (/^1\s+units$/i.test(v)) return "1 unit";
    return v;
  }

  function localizeUnitsInText(value) {
    const lang = getLang();
    let v = normalizeUnitPhrase(value);
    if (lang === "en") return v;
    v = v.replace(/^1 unit$/i, "1 unidade");
    v = v.replace(/^(\d+)×(\d+)\s+units$/i, (_, a, b) => `${a}×${b} unidades`);
    v = v.replace(/^(\d+)\s+units$/i, (_, n) =>
      n === "1" ? "1 unidade" : `${n} unidades`,
    );
    v = v.replace(/\b(\d+)\s+units\b/gi, (_, n) =>
      n === "1" ? "1 unidade" : `${n} unidades`,
    );
    return v;
  }

  function compactPackQuantityValue(value) {
    let v = String(value).trim();
    const packOf = v.match(/^Pack of (\d+)$/i);
    if (packOf) return packOf[1];
    const emb = v.match(/^Embalagem com (\d+)$/i);
    if (emb) return emb[1];
    const grid = v.match(/^(\d+)×(\d+)\s*units?$/i);
    if (grid) return `${grid[1]}×${grid[2]}`;
    const unitsOnly = v.match(/^(\d+)\s*units?$/i);
    if (unitsOnly) return unitsOnly[1];
    const cPack = v.match(/^C\/(\d+)$/i);
    if (cPack) return cPack[1];
    const lp = v.match(/^L(\d+)P(\d+)$/i);
    if (lp) return lp[1];
    const legacyGrid = v.match(/^(\d+)×(\d+)(?:\s*units?)?$/i);
    if (legacyGrid) return legacyGrid[1];
    return v;
  }

  function localizeAttrValue(value, labelEn = "") {
    if (!value || value === "—") return value;
    const canonicalLabel = canonicalAttrLabel(labelEn);
    const lang = getLang();
    if (/>/.test(String(value))) return "—";
    value = normalizeMetricUnits(normalizeUnitPhrase(value));

    if (PACK_QUANTITY_LABELS.has(canonicalLabel)) {
      const compact = compactPackQuantityValue(value);
      if (/^\d+$/.test(String(compact).trim())) {
        const n = compact.trim();
        if (lang === "pt") return n === "1" ? "1 unidade" : `${n} unidades`;
        return n === "1" ? "1 unit" : `${n} units`;
      }
      if (canonicalLabel === "Set of" || canonicalLabel === "Pack Size") {
        return localizeUnitsInText(value);
      }
      return lang === "pt"
        ? localizeUnitsInText(compactPackQuantityValue(value))
        : compactPackQuantityValue(value);
    }

    if (lang === "pt" && canonicalLabel === "Fragrance Type") {
      return formatPortugueseTitlePhrase(value);
    }

    if (lang === "en") {
      const byLabelEn = ATTR_VALUE_BY_LABEL_EN[canonicalLabel]?.[value];
      if (byLabelEn) return byLabelEn;
      if (VALUE_EN[value]) return VALUE_EN[value];
      return localizeUnitsInText(value);
    }

    const byLabel = ATTR_VALUE_BY_LABEL_PT[canonicalLabel]?.[value];
    if (byLabel) return byLabel;
    if (VALUE_PT[value]) return VALUE_PT[value];
    if (OKAJIMA_VALUE_PT[value]) return OKAJIMA_VALUE_PT[value];
    let v = String(value);
    const spf = v.match(/^SPF (\d+)$/i);
    if (spf) return `FPS ${spf[1]}`;
    v = v.replace(/^(\d+)×(\d+) units$/i, (_, a, b) => `${a}×${b} unidades`);
    v = v.replace(/\bUnités\b/g, "unidades");
    v = v.replace(/\bml\b/gi, "ml");
    v = v.replace(/\bkg\b/gi, "kg");
    return localizeUnitsInText(v);
  }

  function localizeAttrs(attrs) {
    if (!attrs?.length) return attrs ?? [];
    return attrs.map((a) => {
      const labelEn = canonicalAttrLabel(a.label);
      return {
        label: localizeAttrLabel(a.label),
        value: localizeAttrValue(a.value, labelEn),
      };
    });
  }

  function localizeStock(stock) {
    if (!stock) return stock;
    const m = String(stock).match(/^(\d+)\s+units$/i);
    if (m) return t("stockUnits")(Number(m[1]));
    const m2 = String(stock).match(/^(\d+)\s+unidades$/i);
    if (m2 && getLang() === "en") return `${m2[1]} units`;
    return localizeUnitsInText(stock);
  }

  function localizeUnitPrice(unit) {
    if (!unit) return unit;
    const lang = getLang();
    let u = String(unit);
    if (lang === "pt") {
      u = u.replace(/\/unit$/i, "/unidade");
      u = u.replace(/\bper unit\b/i, "por unidade");
    } else {
      u = u.replace(/\/unidade$/i, "/unit");
      u = u.replace(/\bpor unidade\b/i, "per unit");
    }
    return u;
  }

  function localizeLastPurchase(text) {
    if (!text) return text;
    const en = text.match(/^(\d+)\s+purchased\s+(\d+)\s+days?\s+ago$/i);
    if (en) return t("lastPurchase")(Number(en[1]), Number(en[2]));
    const pt = text.match(/^(\d+)\s+comprados\s+há\s+(\d+)\s+dias?$/i);
    if (pt && getLang() === "en") return MESSAGES.en.lastPurchase(Number(pt[1]), Number(pt[2]));
    return text;
  }

  function localizeTag(label) {
    const key = String(label ?? "").trim().toLowerCase();
    if (key === "task" || key === "tarefa") return t("tagTask");
    if (key === "points offer" || key === "oferta de pontos") return t("tagPointsOffer");
    if (key === "returnable" || key === "retornável") return t("tagReturnable");
    return label;
  }

  function localizeCard(data) {
    const lang = getLang();
    let discount = data.discount;
    let tags = data.tags;
    if (data.ean) {
      if (discount === true || (discount && String(discount).includes("%"))) {
        discount = ProductCardDeals.mockDiscountLabel(data.ean, lang);
      }
      if (tags?.length) {
        tags = tags.map((tag) => {
          const s = String(tag).toLowerCase();
          if (s === "discount" || s.includes("%")) return ProductCardDeals.mockDiscountLabel(data.ean, lang);
          return localizeTag(tag);
        });
      }
    } else if (tags?.length) {
      tags = tags.map(localizeTag);
    }

    let limits = data.limits;
    if (limits === "promo" || limits === true) {
      limits = t("promoLimits");
    } else if (limits && /^(starts at|a partir de)/i.test(String(limits))) {
      limits = t("promoLimits");
    }

    return {
      ...data,
      attrs: localizeAttrs(data.attrs),
      stock: localizeStock(data.stock),
      unit: localizeUnitPrice(data.unit),
      last: localizeLastPurchase(data.last),
      limits,
      discount,
      tags,
    };
  }

  function applyCardChrome(node) {
    const sold = node.querySelector(".seller-prefix");
    if (sold) sold.textContent = `${t("soldBy")} `;
    const stockLbl = node.querySelector(".stock-prefix");
    if (stockLbl) stockLbl.textContent = `${t("stock")}: `;
  }

  function formatMockStock(ean) {
    const n = (parseInt(String(ean).slice(-3), 10) || 10) % 90;
    return t("stockUnits")(Math.max(12, n + 10));
  }

  function formatMockUnitPrice(ean) {
    const seed = parseInt(String(ean).slice(-5), 10) || 1234;
    const unit = ((seed % 4200) / 100 / 8 + 0.49).toFixed(2).replace(".", ",");
    const suffix = getLang() === "pt" ? "unidade" : "unit";
    return `R$ ${unit}/${suffix}`;
  }

  function formatLastPurchaseFromParts(count, days) {
    return t("lastPurchase")(count, days);
  }

  function applyChromeI18n(page) {
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") node.textContent = val;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      node.placeholder = t(node.getAttribute("data-i18n-placeholder"));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      node.setAttribute("aria-label", t(node.getAttribute("data-i18n-aria")));
    });
    const search = document.getElementById("product-search");
    if (search) {
      if (page === "donizete-variant" && typeof DonizetePlpI18n !== "undefined") {
        DonizetePlpI18n.applyTopNavChrome();
      } else if (page === "variant-shell" && typeof VariantShellPlpI18n !== "undefined") {
        VariantShellPlpI18n.applyPlpChromeLabels();
      } else if (page === "gama-variant" && typeof GamaPlpI18n !== "undefined") {
        GamaPlpI18n.applyTopNavChrome();
      } else if (page === "vilanova-variant" && typeof VilanovaPlpI18n !== "undefined") {
        VilanovaPlpI18n.applyTopNavChrome();
      } else {
        const key =
          page === "compra" ? "searchPlaceholderCompra" : "searchPlaceholderOkajima";
        search.placeholder = t(key);
      }
    }
    document.documentElement.lang = getLang() === "pt" ? "pt-BR" : "en";
    if (page === "variant-shell") {
      document.title = t("variantShellTitle");
    }
  }

  function initLangSwitch(page) {
    const root = document.getElementById("lang-switch");
    if (!root) return;
    const buttons = root.querySelectorAll("[data-lang]");
    const syncUi = () => {
      const lang = getLang();
      buttons.forEach((b) => {
        const active = b.dataset.lang === lang;
        b.classList.toggle("lang-switch__btn--active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      applyChromeI18n(page);
      if (page === "donizete-variant" && typeof DonizetePlpI18n !== "undefined") {
        DonizetePlpI18n.applyTopNavChrome();
        DonizetePlpI18n.applyPlpChromeLabels();
      } else if (page === "variant-shell" && typeof VariantShellPlpI18n !== "undefined") {
        VariantShellPlpI18n.applyPlpChromeLabels();
      } else if (page === "gama-variant" && typeof GamaPlpI18n !== "undefined") {
        GamaPlpI18n.applyTopNavChrome();
        GamaPlpI18n.applyPlpChromeLabels();
      } else if (page === "vilanova-variant" && typeof VilanovaPlpI18n !== "undefined") {
        VilanovaPlpI18n.applyTopNavChrome();
        VilanovaPlpI18n.applyPlpChromeLabels();
      }
      window.dispatchEvent(new CustomEvent("preview-locale-change", { detail: { lang } }));
    };
    buttons.forEach((b) => {
      b.addEventListener("click", () => {
        setLang(b.dataset.lang);
        syncUi();
      });
    });
    syncUi();
  }

  return {
    getLang,
    setLang,
    t,
    localizeAttrs,
    localizeCard,
    applyCardChrome,
    formatMockStock,
    formatMockUnitPrice,
    formatLastPurchaseFromParts,
    applyChromeI18n,
    initLangSwitch,
  };
})();
