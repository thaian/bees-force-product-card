const ForcePortfolioTasksI18n = (() => {
  const STR = {
    pt: {
      portfolioTasks: "Tarefas de portfólio",
      excellence: "Programas de excelência (PED)",
      progressPrefix: "Progresso:",
      progressTasksSuffix: "tarefas",
      startOrder: "Iniciar pedido",
      finishVisit: "Encerrar visita",
      taskDetails: "Detalhes da tarefa",
      searchProducts: "Buscar produtos",
      conditionsLabel: "Condições",
      progressLabel: "Progresso",
      detailBack: "Voltar",
      navHome: "Início",
      navClients: "Clientes",
      navOrders: "Pedidos",
      navPerformance: "Desempenho",
      navMenu: "Menu",
      navMain: "Navegação principal",
      pedProgramChip: "Programa PED",
      excellenceFootnote: "Programa de excelência",
      variantUnit: "Unidade",
      variantDisplay: "Display",
      variantBox: "Caixa",
      productCode: (sku) => `Cód. <strong>${sku}</strong>`,
      productCodesPlaceholder: "SKU <strong>...1234567890</strong> · EAN <strong>123456789012345</strong>",
      productNamePlaceholder: "Nome do produto (placeholder)",
      sellerPlaceholder: "Fornecedor",
    },
    en: {
      portfolioTasks: "Portfolio tasks",
      excellence: "Excellence programs (PED)",
      progressPrefix: "Progress:",
      progressTasksSuffix: "tasks",
      startOrder: "Start order",
      finishVisit: "Finish visit",
      taskDetails: "Task details",
      searchProducts: "Search products",
      conditionsLabel: "Conditions",
      progressLabel: "Progress",
      detailBack: "Back",
      navHome: "Home",
      navClients: "Clients",
      navOrders: "Orders",
      navPerformance: "Performance",
      navMenu: "Menu",
      navMain: "Main navigation",
      pedProgramChip: "PED program",
      excellenceFootnote: "Excellence program",
      variantUnit: "Unit",
      variantDisplay: "Display",
      variantBox: "Box",
      productCode: (sku) => `SKU <strong>${sku}</strong>`,
      productCodesPlaceholder: "SKU <strong>...1234567890</strong> · EAN <strong>123456789012345</strong>",
      productNamePlaceholder: "Product name (placeholder)",
      sellerPlaceholder: "Seller",
    },
  };

  function lang() {
    try {
      return ProductCardI18n?.getLang?.() === "en" ? "en" : "pt";
    } catch {
      return "pt";
    }
  }

  function t(key, ...args) {
    const val = STR[lang()][key] ?? STR.en[key];
    if (typeof val === "function") return val(...args);
    return val ?? key;
  }

  return { t, lang };
})();