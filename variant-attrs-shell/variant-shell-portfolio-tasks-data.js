/**
 * PED demo tasks (agnostic) — no catalog rows until a partner CSV is plugged in.
 * SKUs are placeholders; detail cards use task metadata (resolver returns null).
 */
globalThis.ForcePortfolioTasksData = (() => {
  const LIST_IMG_A = "icon-cart.svg";
  const LIST_IMG_B = "icon-flag.svg";

  function flattenGroupProducts(groups) {
    const seen = new Set();
    const products = [];
    for (const group of groups || []) {
      for (const product of group.products || []) {
        const sku = String(product.sku || "").trim();
        if (!sku || seen.has(sku)) continue;
        seen.add(sku);
        products.push(product);
      }
    }
    return products;
  }

  function withDetailProducts(detail) {
    return { ...detail, products: flattenGroupProducts(detail.groups) };
  }

  const VISIT_PT = {
    clientName: "PDV Exemplo · Região Norte",
    visitId: "SHELL-POC-0001",
    timer: "00:08",
    progressTasks: "0/3",
    coinsEarned: "+0 moedas",
  };

  const VISIT_EN = {
    clientName: "Sample store · North region",
    visitId: "SHELL-POC-0001",
    timer: "00:08",
    progressTasks: "0/3",
    coinsEarned: "+0 coins",
  };

  const DETAIL_PHOTO = "icons/icon-package.svg";

  const TASKS_PT = [
    {
      id: "ped-shell-lista-fechada",
      kind: "campaign",
      openable: true,
      title: "Campanha PED ilustrativa — positivar SKUs da lista neste PDV (sem catálogo conectado).",
      coins: "180 moedas",
      expires: "Encerra em 30/06",
      progress: { label: "0 / 3 SKUs", pct: 0 },
      images: [LIST_IMG_A, LIST_IMG_B],
      extraCount: "+1",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Lista fechada (demo)",
        description:
          "Fluxo igual ao Donizete: tarefas → detalhe → Iniciar pedido. O catálogo fica vazio até exportar o CSV do parceiro.",
        progress: { label: "0 / 3 SKUs", pct: 0 },
        offerTitle: "Regras",
        offerSubtitle: "Mín. 1 unidade por SKU quando o catálogo existir.",
        groups: [
          {
            title: "Lista demo",
            conditions: "Placeholder",
            groupProgress: "0 / 3",
            open: true,
            products: [
              { name: "Produto demo A", sku: "SHELL-001", imageUrl: DETAIL_PHOTO },
              { name: "Produto demo B", sku: "SHELL-002", imageUrl: DETAIL_PHOTO },
              { name: "Produto demo C", sku: "SHELL-003", imageUrl: DETAIL_PHOTO },
            ],
          },
        ],
      }),
    },
    {
      id: "ped-shell-combo",
      kind: "campaign",
      openable: true,
      title: "Combo PED (AND) — incluir todos os itens do pacote no pedido.",
      coins: "220 moedas",
      expires: "Encerra em 15/07",
      progress: { label: "0 / 2 itens", pct: 0 },
      images: [LIST_IMG_B, LIST_IMG_A],
      extraCount: "",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Pacote AND (demo)",
        description: "Dois blocos obrigatórios no mesmo pedido. Tag Task aparece no catálogo só para SKUs do programa.",
        progress: { label: "0 / 2 itens", pct: 0 },
        offerTitle: "Itens",
        offerSubtitle: "Substitua pelos codigo_produto reais do parceiro.",
        groups: [
          {
            title: "Bloco 1",
            conditions: "Mín. 1 un.",
            groupProgress: "0 / 1",
            open: true,
            products: [{ name: "SKU combo 1", sku: "SHELL-101", imageUrl: DETAIL_PHOTO }],
          },
          {
            title: "Bloco 2",
            conditions: "Mín. 1 un.",
            groupProgress: "0 / 1",
            open: false,
            products: [{ name: "SKU combo 2", sku: "SHELL-102", imageUrl: DETAIL_PHOTO }],
          },
        ],
      }),
    },
    {
      id: "ped-shell-mix",
      kind: "campaign",
      openable: true,
      title: "Mix por categoria — 1 SKU vendido em cada família (demo).",
      coins: "200 moedas",
      expires: "Encerra em 31/05",
      progress: { label: "0 / 2 categorias", pct: 0 },
      images: [LIST_IMG_A],
      extraCount: "+1",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Mix categorias (demo)",
        description: "Exemplo de desafio multi-grupo. Dados plugados depois via export-*-variant-csv.py.",
        progress: { label: "0 / 2 categorias", pct: 0 },
        offerTitle: "Famílias",
        offerSubtitle: "Um exemplar por grupo.",
        groups: [
          {
            title: "Família A",
            conditions: "Mín. 1 SKU",
            groupProgress: "0 / 1",
            open: true,
            products: [{ name: "Item família A", sku: "SHELL-201", imageUrl: DETAIL_PHOTO }],
          },
          {
            title: "Família B",
            conditions: "Mín. 1 SKU",
            groupProgress: "0 / 1",
            open: false,
            products: [{ name: "Item família B", sku: "SHELL-202", imageUrl: DETAIL_PHOTO }],
          },
        ],
      }),
    },
  ];

  function localizeGroups(ptGroups, groupTexts) {
    return groupTexts.map((text, index) => ({
      ...text,
      products: ptGroups[index]?.products || [],
    }));
  }

  function mapTaskToEn(task) {
    const ptGroups = task.detail?.groups || [];
    let patch = null;

    switch (task.id) {
      case "ped-shell-lista-fechada":
        patch = {
          title: "Illustrative PED campaign — merchandise list SKUs at this store (catalog not connected).",
          coins: "180 coins",
          expires: "Ends Jun 30",
          progress: { label: "0 / 3 SKUs", pct: 0 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Closed list (demo)",
            description:
              "Same flow as Donizete: tasks → detail → Start order. Catalog stays empty until you export the partner CSV.",
            progress: { label: "0 / 3 SKUs", pct: 0 },
            offerTitle: "Rules",
            offerSubtitle: "Min. 1 unit per SKU once catalog exists.",
            groups: localizeGroups(ptGroups, [
              { title: "Demo list", conditions: "Placeholder", groupProgress: "0 / 3", open: true },
            ]),
          }),
        };
        break;
      case "ped-shell-combo":
        patch = {
          title: "PED combo (AND) — include every bundle item in the order.",
          coins: "220 coins",
          expires: "Ends Jul 15",
          progress: { label: "0 / 2 items", pct: 0 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "AND bundle (demo)",
            description: "Two mandatory blocks in one order. Task tag appears only for program SKUs in catalog.",
            progress: { label: "0 / 2 items", pct: 0 },
            offerTitle: "Items",
            offerSubtitle: "Replace with partner codigo_produto values.",
            groups: localizeGroups(ptGroups, [
              { title: "Block 1", conditions: "Min. 1 unit", groupProgress: "0 / 1", open: true },
              { title: "Block 2", conditions: "Min. 1 unit", groupProgress: "0 / 1", open: false },
            ]),
          }),
        };
        break;
      case "ped-shell-mix":
        patch = {
          title: "Category mix — sell 1 SKU in each family (demo).",
          coins: "200 coins",
          expires: "Ends May 31",
          progress: { label: "0 / 2 categories", pct: 0 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Category mix (demo)",
            description: "Multi-group challenge sample. Plug data later via export-*-variant-csv.py.",
            progress: { label: "0 / 2 categories", pct: 0 },
            offerTitle: "Families",
            offerSubtitle: "One example per group.",
            groups: localizeGroups(ptGroups, [
              { title: "Family A", conditions: "Min. 1 SKU", groupProgress: "0 / 1", open: true },
              { title: "Family B", conditions: "Min. 1 SKU", groupProgress: "0 / 1", open: false },
            ]),
          }),
        };
        break;
      default:
        return task;
    }

    return { ...task, ...patch, images: task.images, extraCount: task.extraCount };
  }

  const TASKS_EN = TASKS_PT.map(mapTaskToEn);

  function localeIsEn() {
    return typeof ProductCardI18n !== "undefined" && ProductCardI18n.getLang() === "en";
  }

  function resolveBundle() {
    return localeIsEn()
      ? { visit: VISIT_EN, tasks: TASKS_EN }
      : { visit: VISIT_PT, tasks: TASKS_PT };
  }

  return {
    get visit() {
      return resolveBundle().visit;
    },
    get tasks() {
      return resolveBundle().tasks;
    },
  };
})();