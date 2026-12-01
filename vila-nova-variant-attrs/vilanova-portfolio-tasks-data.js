/**
 * Programas de excelência Vila Nova Atacado (PED) — cards na lista Force Portfolio Tasks.
 * SKUs e imagens do catálogo em data/partners/vilanova/portfolio-produtos.csv.
 * Progresso lista = detalhe; mecânicas mock alinhadas ao portfólio do parceiro.
 */
globalThis.ForcePortfolioTasksData = (() => {
  const IMG = {
    havA: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7909843212973_1.jpg",
    havB: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7909843212997_1.jpg",
    alwaysA: "https://files.vilanova.com.br/public-bucket/images/bees/big/107216_1.jpg",
    wineA: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/6001108098269_1.jpg",
    biscA: "https://files.vilanova.com.br/public-bucket/images/bees/big/120730_1.jpg",
    bigfral: "https://files.vilanova.com.br/public-bucket/images/bees/big/115633_1.jpg",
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
    clientName: "Atacado Bom Preço · Joinville",
    visitId: "VN-POC-9042",
    timer: "00:16",
    progressTasks: "0/5",
    coinsEarned: "+0 moedas",
  };

  const VISIT_EN = {
    clientName: "Atacado Bom Preço · Joinville",
    visitId: "VN-POC-9042",
    timer: "00:16",
    progressTasks: "0/5",
    coinsEarned: "+0 coins",
  };

  const TASKS_PT = [
    {
      id: "ped-vn-havaianas-grade",
      kind: "campaign",
      openable: true,
      title: "PED calçados: positivar grades Havaianas (Brasil Light + Aloha) neste PDV.",
      coins: "320 moedas",
      expires: "Encerra em 31/07",
      progress: { label: "2 / 5 grades", pct: 40 },
      images: [IMG.havA, IMG.havB],
      extraCount: "+3",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Havaianas — grade Brasil Light",
        description: "Brasil Light: 2/3 grades. Linha Aloha: nenhuma grade positivada (0/2). Total 2/5.",
        progress: { label: "2 / 5 grades positivadas", pct: 40 },
        offerTitle: "Grades obrigatórias",
        offerSubtitle: "Mín. 1 par por EAN em cada linha.",
        groups: [
          {
            title: "Brasil Light branco",
            conditions: "Mín. 1 par por EAN",
            groupProgress: "2 / 3",
            open: true,
            products: [
              { name: "Havaianas Brasil Light Branco 37/38", sku: "7909843212973", imageUrl: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7909843212973_1.jpg" },
              { name: "Havaianas Brasil Light Branco 39/40", sku: "7909843212980", imageUrl: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7909843212980_1.jpg" },
              { name: "Havaianas Brasil Light Branco 41/42", sku: "7909843212997", imageUrl: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7909843212997_1.jpg" },
            ],
          },
          {
            title: "Aloha Azul Maceió",
            conditions: "Mín. 1 par por EAN",
            groupProgress: "0 / 2",
            open: false,
            products: [
              { name: "Sandália Havaianas Aloha Azul Maceió 37/38", sku: "7909989901762", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/126322_1.jpg" },
              { name: "Sandália Havaianas Aloha Azul Maceió 39/40", sku: "7909989901779", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/7909989901779_1.jpg" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-vn-always-basico",
      kind: "campaign",
      openable: true,
      title: "Lista PED Always Básico: 4 SKUs com abas neste PDV (2/4).",
      coins: "210 moedas",
      expires: "Encerra em 30/06",
      progress: { label: "2 / 4 SKUs", pct: 50 },
      images: [IMG.alwaysA, IMG.alwaysA],
      extraCount: "+2",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Always Básico — cobertura",
        description: "Seca e suave com abas 8un vendidas; packs 32un pendentes.",
        progress: { label: "2 / 4 SKUs positivados", pct: 50 },
        offerTitle: "Lista Always",
        offerSubtitle: "Mín. 1 pacote por EAN.",
        groups: [
          {
            title: "Pack 8 unidades",
            conditions: "Mín. 1 pacote por EAN",
            groupProgress: "2 / 2",
            open: true,
            products: [
              { name: "Absorvente Always Básico Com Abas Seca 8un", sku: "7500435127226", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/107216_1.jpg" },
              { name: "Absorvente Always Básico Com Abas Suave 8un", sku: "7500435127240", imageUrl: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7500435127240_1.jpg" },
            ],
          },
          {
            title: "Leve + pague 32 un",
            conditions: "Mín. 1 pacote por EAN",
            groupProgress: "0 / 2",
            open: false,
            products: [
              { name: "Absorvente Always Básico Seca Leve + Pague 32un", sku: "7500435127288", imageUrl: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7500435127288_1.jpg" },
              { name: "Absorvente Always Básico Suave Leve + Pague 32un", sku: "7500435126199", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/7500435126199_1.jpg" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-vn-vinhos-importados",
      kind: "campaign",
      openable: true,
      title: "Desafio adega Vila Nova: R$ 2.160 em vinhos importados da lista.",
      coins: "380 moedas",
      expires: "Encerra em 15/08",
      progress: { label: "R$ 540 / R$ 2.160", pct: 25 },
      images: [IMG.wineA, IMG.wineA],
      extraCount: "+2",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Vinhos 750 ml — importados",
        description: "Bloco África do Sul: Nederburg vendido (R$ 540 / R$ 720). Bloco Argentina: nenhuma garrafa (R$ 0 / R$ 1.440).",
        progress: { label: "R$ 540 / R$ 2.160", pct: 25 },
        offerTitle: "Rótulos elegíveis",
        offerSubtitle: "Mín. 1 garrafa por EAN em cada bloco.",
        groups: [
          {
            title: "África do Sul · 750 ml",
            conditions: "Meta bloco R$ 720",
            groupProgress: "R$ 540 / R$ 720",
            open: true,
            products: [
              { name: "Vinho Nederburg Cabernet Sauvignon Tinto 750ml", sku: "6001108098269", imageUrl: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/6001108098269_1.jpg" },
            ],
          },
          {
            title: "Argentina · Alfredo Roca",
            conditions: "Meta bloco R$ 1.440 · mín. 2 garrafas",
            groupProgress: "R$ 0 / R$ 1.440",
            open: false,
            products: [
              { name: "Vinho Alfredo Roca Malbec Tinto 750ml", sku: "7790607000352", imageUrl: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7790607000352_1.jpg" },
              { name: "Vinho Alfredo Roca Pinot Noir 750ml", sku: "7790607001502", imageUrl: "https://vilanova.s3.sa-east-1.amazonaws.com/images/bees/big/7790607001502_1.jpg" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-vn-biscoitos-adria",
      kind: "campaign",
      openable: true,
      title: "PED biscoitos: positivar 4 referências Adria da campanha (3/4).",
      coins: "175 moedas",
      expires: "Encerra em 30/06",
      progress: { label: "3 / 4 SKUs", pct: 75 },
      images: [IMG.biscA, IMG.biscA],
      extraCount: "+1",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Adria — lista force",
        description: "Craker Folhata, Tortinhas Chocolate e Morango concluídos; Tortinhas Limão pendente.",
        progress: { label: "3 / 4 SKUs positivados", pct: 75 },
        offerTitle: "Lista Adria",
        offerSubtitle: "Mín. 1 unidade por EAN.",
        groups: [
          {
            title: "Salgados / Craker",
            conditions: "Mín. 1 un.",
            groupProgress: "1 / 1",
            open: true,
            products: [
              { name: "Biscoito Adria Craker Folhata 170g", sku: "7896085087189", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/120730_1.jpg" },
            ],
          },
          {
            title: "Tortinhas recheadas",
            conditions: "Mín. 1 un. por EAN",
            groupProgress: "2 / 3",
            open: false,
            products: [
              { name: "Biscoito Adria Tortinhas Chocolate 140g", sku: "7896085086632", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/117493_1.jpg" },
              { name: "Biscoito Adria Tortinhas Morango 140g", sku: "7896085086625", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/117494_1.jpg" },
              { name: "Biscoito Adria Tortinhas Limão 140g", sku: "7896085086649", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/117495_1.jpg" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-vn-bigfral-adulto",
      kind: "campaign",
      openable: true,
      title: "PED Bigfral adulto: cobrir Derma Plus e linha Noturna (5 SKUs).",
      coins: "195 moedas",
      expires: "Encerra em 20/07",
      progress: { label: "1 / 5 SKUs", pct: 20 },
      images: [IMG.bigfral, IMG.bigfral],
      extraCount: "+1",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Bigfral Derma Plus",
        description: "Derma Plus: só tamanho G vendido (1/3). Noturna: nenhum SKU (0/2). Total 1/5.",
        progress: { label: "1 / 5 SKUs positivados", pct: 20 },
        offerTitle: "Fraldas adulto",
        offerSubtitle: "Mín. 1 pacote por EAN em cada linha.",
        groups: [
          {
            title: "Derma Plus",
            conditions: "Mín. 1 un. por EAN",
            groupProgress: "1 / 3",
            open: true,
            products: [
              { name: "Fralda Adulta Bigfral Derma Plus G 16un", sku: "7896012880210", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/115633_1.jpg" },
              { name: "Fralda Adulta Bigfral Derma Plus M 18un", sku: "7896012880203", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/115634_1.jpg" },
              { name: "Fralda Adulta Bigfral Derma Plus XG 14un", sku: "7896012880227", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/115632_1.jpg" },
            ],
          },
          {
            title: "Noturna",
            conditions: "Mín. 1 un. por EAN",
            groupProgress: "0 / 2",
            open: false,
            products: [
              { name: "Fralda Adulta Bigfral Noturna G 7un", sku: "7896012801895", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/113746_1.jpg" },
              { name: "Fralda Adulta Bigfral Noturna M 8un", sku: "7896012801888", imageUrl: "https://files.vilanova.com.br/public-bucket/images/bees/big/113742_1.jpg" },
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
      case "ped-vn-havaianas-grade":
        patch = {
          title: "Footwear PED: merchandise Havaianas Brasil Light + Aloha grades.",
          coins: "320 coins",
          expires: "Ends 31/07",
          progress: { label: "2 / 5 sizes", pct: 40 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Havaianas — grade coverage",
            description: "Brasil Light 2/3; Aloha line 0/2. Total 2/5.",
            progress: { label: "2 / 5 sizes merchandised", pct: 40 },
            offerTitle: "Grades obrigatórias",
            offerSubtitle: "Mín. 1 par por EAN em cada linha.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-vn-always-basico":
        patch = {
          title: "Always Basic PED list: 4 wing SKUs at this store (2/4).",
          coins: "210 coins",
          expires: "Ends 30/06",
          progress: { label: "2 / 4 SKUs", pct: 50 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Always Basic — coverage",
            description: "Dry and soft 8-pack wings sold; 32-pack bundles pending.",
            progress: { label: "2 / 4 SKUs merchandised", pct: 50 },
            offerTitle: "Lista Always",
            offerSubtitle: "Mín. 1 pacote por EAN.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-vn-vinhos-importados":
        patch = {
          title: "Vila Nova cellar challenge: R$ 2,160 in listed imported wines.",
          coins: "380 coins",
          expires: "Ends 15/08",
          progress: { label: "R$ 540 / R$ 2,160", pct: 25 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Imported wine 750 ml",
            description: "Sum of three labels. Nederburg in cart (R$ 540); Malbec and Pinot pending.",
            progress: { label: "R$ 540 / R$ 2,160", pct: 25 },
            offerTitle: "Rótulos elegíveis",
            offerSubtitle: "Mín. 1 garrafa por EAN em cada bloco.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-vn-biscoitos-adria":
        patch = {
          title: "Biscuits PED: merchandise 4 Adria campaign SKUs (3/4).",
          coins: "175 coins",
          expires: "Ends 30/06",
          progress: { label: "3 / 4 SKUs", pct: 75 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Adria — force list",
            description: "Craker Folhata, Chocolate and Strawberry Tortinhas done; Lemon pending.",
            progress: { label: "3 / 4 SKUs merchandised", pct: 75 },
            offerTitle: "Lista Adria",
            offerSubtitle: "Mín. 1 unidade por EAN.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-vn-bigfral-adulto":
        patch = {
          title: "Bigfral adult PED: cover Derma Plus and Night line (5 SKUs).",
          coins: "195 coins",
          expires: "Ends 20/07",
          progress: { label: "1 / 5 SKUs", pct: 20 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Bigfral adult",
            description: "Derma Plus: size L only (1/3). Night line: none (0/2). Total 1/5.",
            progress: { label: "1 / 5 SKUs merchandised", pct: 20 },
            offerTitle: "Fraldas adulto",
            offerSubtitle: "Mín. 1 pacote por EAN em cada linha.",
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
