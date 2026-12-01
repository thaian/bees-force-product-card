/**
 * Programas de excelência Donizete (PED) — cards na lista Force Portfolio Tasks.
 * SKUs e imagens do catálogo em data/partners/donizete/portfolio-produtos.csv.
 * Progresso lista = detalhe; mecânicas mock alinhadas ao portfólio do parceiro.
 */
globalThis.ForcePortfolioTasksData = (() => {
  const IMG = {
    lineaLeite: "https://donizete.agilecdn.com.br/1076.jpg?v=542-3659940496",
    lineaBranco: "https://donizete.agilecdn.com.br/1077.jpg?v=542-3659940496",
    lineaDark: "https://donizete.agilecdn.com.br/1078.png?v=542-3659940496",
    lineaCulinario: "https://donizete.agilecdn.com.br/1079.png?v=542-3659940496",
    pedigree20: "https://donizete.agilecdn.com.br/105121.png?v=542-3659940496",
    pedigreeLata: "https://donizete.agilecdn.com.br/105191.png?v=542-3659940496",
    whiskasPeixe: "https://donizete.agilecdn.com.br/105188.jpg?v=542-3659940496",
    whiskasCarne: "https://donizete.agilecdn.com.br/105189.png?v=542-3659940496",
    urca500: "https://donizete.agilecdn.com.br/105390.png?v=542-3659940496",
    urca2l: "https://donizete.agilecdn.com.br/105394.jpg?v=542-3659940496",
    urcaConc: "https://donizete.agilecdn.com.br/1088.png?v=542-3659940496",
    picole: "https://donizete.agilecdn.com.br/1.png?v=542-3659940496",
    pote: "https://donizete.agilecdn.com.br/10.png?v=542-3659940496",
    poteChoco: "https://donizete.agilecdn.com.br/104.png?v=542-3659940496",
    atumOleo: "https://donizete.agilecdn.com.br/125984.png?v=542-3659940496",
    atumNatural: "https://donizete.agilecdn.com.br/125985.png?v=542-3659940496",
  };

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
    clientName: "Mercado Central · Fortaleza",
    visitId: "485462249",
    timer: "00:14",
    progressTasks: "0/5",
    coinsEarned: "+0 moedas",
  };

  const VISIT_EN = {
    clientName: "Mercado Central · Fortaleza",
    visitId: "485462249",
    timer: "00:14",
    progressTasks: "0/5",
    coinsEarned: "+0 coins",
  };

  const TASKS_PT = [
    {
      id: "ped-dz-linea-zero",
      kind: "campaign",
      openable: true,
      title: "PED Linea: positivar 4 referências zero açúcar da lista neste PDV.",
      coins: "240 moedas",
      expires: "Encerra em 20/06",
      progress: { label: "2 / 4 SKUs", pct: 50 },
      images: [IMG.lineaLeite, IMG.lineaBranco],
      extraCount: "+2",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Linea zero açúcar — lista Donizete",
        description: "Dois blocos no PDV: tabletes finalizados (2/2); culinário 250 g ainda aberto (0/2). Total 2/4 SKUs.",
        progress: { label: "2 / 4 SKUs positivados", pct: 50 },
        offerTitle: "Lista fechada",
        offerSubtitle: "Mín. 1 unidade por SKU em cada bloco.",
        groups: [
          {
            title: "Tabletes 15x13 g",
            conditions: "Mín. 1 display por SKU",
            groupProgress: "2 / 2",
            open: true,
            products: [
              { name: "Chocolate Linea Ao Leite Zero Açúcar 15X13G", sku: "1076", imageUrl: "https://donizete.agilecdn.com.br/1076.jpg?v=542-3659940496" },
              { name: "Chocolate Linea Branco Zero Açúcar 15X13G", sku: "1077", imageUrl: "https://donizete.agilecdn.com.br/1077.jpg?v=542-3659940496" },
            ],
          },
          {
            title: "Culinário 250 g",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "0 / 2",
            open: false,
            products: [
              { name: "Chocolate Linea Culinário Dark Zero 250G", sku: "1078", imageUrl: "https://donizete.agilecdn.com.br/1078.png?v=542-3659940496" },
              { name: "Chocolate Linea Culinário Ao Leite Zero 250G", sku: "1079", imageUrl: "https://donizete.agilecdn.com.br/1079.png?v=542-3659940496" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-dz-pet-familia",
      kind: "campaign",
      openable: true,
      title: "PED Pet: pedido com 4 SKUs distintos (Pedigree + Whiskas) libera bonificação.",
      coins: "300 moedas",
      expires: "Encerra em 30/06",
      progress: { label: "2 / 4 itens", pct: 50 },
      images: [IMG.pedigree20, IMG.whiskasPeixe],
      extraCount: "+2",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Família Pet — pacote AND",
        description: "Bloco cão concluído (ração + lata Pedigree). Bloco gato pendente: nenhuma lata Whiskas no pedido (0/2).",
        progress: { label: "2 / 4 itens no combo", pct: 50 },
        offerTitle: "Itens obrigatórios",
        offerSubtitle: "Cada bloco deve fechar antes da bonificação.",
        groups: [
          {
            title: "Pedigree — cão",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "2 / 2",
            open: true,
            products: [
              { name: "Pedigree Adulto Carne Frango e Cereais 20KG", sku: "105121", imageUrl: "https://donizete.agilecdn.com.br/105121.png?v=542-3659940496" },
              { name: "Pedigree Lata Adulto Carne ao Molho 290G", sku: "105191", imageUrl: "https://donizete.agilecdn.com.br/105191.png?v=542-3659940496" },
            ],
          },
          {
            title: "Whiskas — gato",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "0 / 2",
            open: false,
            products: [
              { name: "Whiskas Lata Adulto Atum ao Molho 290G", sku: "105188", imageUrl: "https://donizete.agilecdn.com.br/105188.jpg?v=542-3659940496" },
              { name: "Whiskas Lata Adulto Carne Patê 290G", sku: "105189", imageUrl: "https://donizete.agilecdn.com.br/105189.png?v=542-3659940496" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-dz-urca-amaciantes",
      kind: "campaign",
      openable: true,
      title: "Lista PED Urca: positivar 5 amaciantes do programa neste PDV.",
      coins: "210 moedas",
      expires: "Encerra em 15/07",
      progress: { label: "3 / 5 SKUs", pct: 60 },
      images: [IMG.urcaConc, IMG.urca500],
      extraCount: "+3",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Urca — cobertura amaciantes",
        description: "Concentrados fechados (2/2). Linha diluída: só 500 ml brisa vendido (1/3). Total 3/5.",
        progress: { label: "3 / 5 SKUs positivados", pct: 60 },
        offerTitle: "Lista Urca",
        offerSubtitle: "Mín. 1 unidade por SKU em cada bloco.",
        groups: [
          {
            title: "Concentrados 1 L",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "2 / 2",
            open: true,
            products: [
              { name: "Amaciante Urca Concentrado Brisa da Primavera 1L", sku: "1088", imageUrl: "https://donizete.agilecdn.com.br/1088.png?v=542-3659940496" },
              { name: "Amaciante Urca Concentrado Paixão Sedutora 1L", sku: "1089", imageUrl: "https://donizete.agilecdn.com.br/1089.png?v=542-3659940496" },
            ],
          },
          {
            title: "Diluídos / família",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "1 / 3",
            open: false,
            products: [
              { name: "Amaciante Urca Brisa da Primavera Azul 500ML", sku: "105390", imageUrl: "https://donizete.agilecdn.com.br/105390.png?v=542-3659940496" },
              { name: "Amaciante Urca Herbal Natural Inspiração 2LT", sku: "105394", imageUrl: "https://donizete.agilecdn.com.br/105394.jpg?v=542-3659940496" },
              { name: "Amaciante Urca Brisa da Praia 2000ML", sku: "105943", imageUrl: "https://donizete.agilecdn.com.br/105943.png?v=542-3659940496" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-dz-verao-gelados",
      kind: "campaign",
      openable: true,
      title: "Desafio verão Nestlé: atingir R$ 620 em gelados elegíveis no período.",
      coins: "270 moedas",
      expires: "Encerra em 31/01",
      progress: { label: "R$ 186 / R$ 620", pct: 30 },
      images: [IMG.picole, IMG.pote],
      extraCount: "+1",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Verão — congelados Nestlé",
        description: "Picolés: Chambinho vendido (1/2 · R$ 36). Potes: creme 1,5 L vendido (1/2 · R$ 150). Soma R$ 186 / R$ 620.",
        progress: { label: "R$ 186 / R$ 620", pct: 30 },
        offerTitle: "SKUs elegíveis",
        offerSubtitle: "Cada bloco contribui com valor e SKU distinto.",
        groups: [
          {
            title: "Picolés unitários",
            conditions: "Mín. 1 un. por SKU · meta bloco R$ 120",
            groupProgress: "1 / 2 SKUs · R$ 36",
            open: true,
            products: [
              { name: "Picolé Nestlé Chambinho Morango 45G", sku: "1", imageUrl: "https://donizete.agilecdn.com.br/1.png?v=542-3659940496" },
              { name: "Picolé Nestlé La Frutta Morango ao Leite 60G", sku: "152", imageUrl: "https://donizete.agilecdn.com.br/152.jpg?v=542-3659940496" },
            ],
          },
          {
            title: "Potes 1,5 L",
            conditions: "Mín. 1 un. por SKU · meta bloco R$ 500",
            groupProgress: "1 / 2 SKUs · R$ 150",
            open: false,
            products: [
              { name: "Pote Nestlé Creme 1,5L", sku: "10", imageUrl: "https://donizete.agilecdn.com.br/10.png?v=542-3659940496" },
              { name: "Pote Nestlé Napolitano 1,5L", sku: "11", imageUrl: "https://donizete.agilecdn.com.br/11.png?v=542-3659940496" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-dz-mesa-basica",
      kind: "campaign",
      openable: true,
      title: "PED mercearia: positivar 4 latas de atum GDC da lista no PDV.",
      coins: "180 moedas",
      expires: "Encerra em 30/06",
      progress: { label: "2 / 4 SKUs", pct: 50 },
      images: [IMG.atumOleo, IMG.atumNatural],
      extraCount: "+2",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Mesa básica — atum GDC",
        description: "Pedacinhos concluídos (2/2). Linha ralada ainda zerada (0/2). Total 2/4 SKUs.",
        progress: { label: "2 / 4 SKUs positivados", pct: 50 },
        offerTitle: "Lista conservas",
        offerSubtitle: "Mín. 1 lata por SKU em cada bloco.",
        groups: [
          {
            title: "Pedacinhos",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "2 / 2",
            open: true,
            products: [
              { name: "Atum GDC Pedacinhos em Óleo 170G", sku: "125984", imageUrl: "https://donizete.agilecdn.com.br/125984.png?v=542-3659940496" },
              { name: "Atum GDC Pedacinhos Natural 170G", sku: "125985", imageUrl: "https://donizete.agilecdn.com.br/125985.png?v=542-3659940496" },
            ],
          },
          {
            title: "Ralados",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "0 / 2",
            open: false,
            products: [
              { name: "Atum GDC Ralado Defumado 170G", sku: "125986", imageUrl: "https://donizete.agilecdn.com.br/125986.png?v=542-3659940496" },
              { name: "Atum GDC Ralado em Óleo 170G", sku: "125987", imageUrl: "https://donizete.agilecdn.com.br/125987.png?v=542-3659940496" },
            ],
          }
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
      case "ped-dz-linea-zero":
        patch = {
          title: "Linea PED: merchandise 4 zero-sugar SKUs from the list at this store.",
          coins: "240 coins",
          expires: "Ends 20/06",
          progress: { label: "2 / 4 SKUs", pct: 50 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Linea zero sugar — Donizete list",
            description: "Each list SKU sold and merchandised adds 1 (max. 4). Today: milk and white tablets are done.",
            progress: { label: "2 / 4 SKUs merchandised", pct: 50 },
            offerTitle: "Lista fechada",
            offerSubtitle: "Mín. 1 unidade por SKU em cada bloco.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-dz-pet-familia":
        patch = {
          title: "Pet PED: order with 4 distinct SKUs (Pedigree + Whiskas) unlocks reward.",
          coins: "300 coins",
          expires: "Ends 30/06",
          progress: { label: "2 / 4 items", pct: 50 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Pet family — AND bundle",
            description: "Four required SKUs in one order. 20 kg bag and Pedigree can in cart (2/4); Whiskas still pending.",
            progress: { label: "2 / 4 items in combo", pct: 50 },
            offerTitle: "Itens obrigatórios",
            offerSubtitle: "Cada bloco deve fechar antes da bonificação.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-dz-urca-amaciantes":
        patch = {
          title: "Urca PED list: merchandise 5 program softeners at this store.",
          coins: "210 coins",
          expires: "Ends 15/07",
          progress: { label: "3 / 5 SKUs", pct: 60 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Urca — softener coverage",
            description: "Each list reference counts once. Done: spring concentrate, seduction, and 500 ml breeze.",
            progress: { label: "3 / 5 SKUs merchandised", pct: 60 },
            offerTitle: "Lista Urca",
            offerSubtitle: "Mín. 1 unidade por SKU em cada bloco.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-dz-verao-gelados":
        patch = {
          title: "Nestlé summer challenge: hit R$ 620 in eligible frozen treats.",
          coins: "270 coins",
          expires: "Ends 31/01",
          progress: { label: "R$ 186 / R$ 620", pct: 30 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Summer — Nestlé frozen",
            description: "Sum of list popsicles and tubs. Sold this visit: Chambinho (R$ 36) + 1.5 L cream tub (R$ 150) = R$ 186.",
            progress: { label: "R$ 186 / R$ 620", pct: 30 },
            offerTitle: "SKUs elegíveis",
            offerSubtitle: "Cada bloco contribui com valor e SKU distinto.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-dz-mesa-basica":
        patch = {
          title: "Pantry PED: merchandise 4 GDC tuna cans from the list.",
          coins: "180 coins",
          expires: "Ends 30/06",
          progress: { label: "2 / 4 SKUs", pct: 50 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Pantry — GDC tuna",
            description: "Closed canned list. Oil and natural sold; smoked and oil flakes pending.",
            progress: { label: "2 / 4 SKUs merchandised", pct: 50 },
            offerTitle: "Lista conservas",
            offerSubtitle: "Mín. 1 lata por SKU em cada bloco.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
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
