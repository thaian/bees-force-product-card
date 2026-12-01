/**
 * Programas de excelência Gama (PED) — cards na lista Force Portfolio Tasks.
 * SKUs e imagens do catálogo em data/partners/gama/portfolio-produtos.csv.
 * Progresso lista = detalhe; mecânicas mock alinhadas ao portfólio do parceiro.
 */
globalThis.ForcePortfolioTasksData = (() => {
  const IMG = {
    nailA: "https://blobs.isthmus.api.br/imagens/189-Produto-7699-media-141810ce-2671-4722-b9e5-0f7a7167843c.png",
    nailB: "https://blobs.isthmus.api.br/imagens/189-Produto-11611-media-a2f772fc-d457-4fb4-a808-bff1e715ec83.png",
    intimusA: "https://blobs.isthmus.api.br/imagens/189-Produto-5155-media-3c8e.png",
    pasteA: "https://blobs.isthmus.api.br/imagens/189-Produto-25985-media-2.png",
    fraldaA: "https://blobs.isthmus.api.br/imagens/189-Produto-24104-media-2.png",
    koleston: "https://blobs.isthmus.api.br/imagens/189-Produto-12999-media-a7c2a6ae-c01f-476d-9139-36411d4bd898.png",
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
    clientName: "Bar e Mercearia Sol · Manaus",
    visitId: "189-POC-4821",
    timer: "00:21",
    progressTasks: "0/5",
    coinsEarned: "+0 moedas",
  };

  const VISIT_EN = {
    clientName: "Bar e Mercearia Sol · Manaus",
    visitId: "189-POC-4821",
    timer: "00:21",
    progressTasks: "0/5",
    coinsEarned: "+0 coins",
  };

  const TASKS_PT = [
    {
      id: "ped-gm-unhas-lista",
      kind: "campaign",
      openable: true,
      title: "PED beleza Gama: positivar 5 itens da lista unhas (removedor + esmaltes).",
      coins: "200 moedas",
      expires: "Encerra em 30/06",
      progress: { label: "3 / 5 SKUs", pct: 60 },
      images: [IMG.nailA, IMG.nailB],
      extraCount: "+3",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Unhas — lista Isthmus",
        description: "Preparação fechada (removedor + Colorama nu, 2/2). Paleta Risque/Colorama cremoso: 1/3. Total 3/5.",
        progress: { label: "3 / 5 SKUs positivados", pct: 60 },
        offerTitle: "Lista unhas",
        offerSubtitle: "Mín. 1 un. por SKU em cada bloco.",
        groups: [
          {
            title: "Preparação",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "2 / 2",
            open: true,
            products: [
              { name: "Removedor de Esmalte Farmax Base Acetona 100ml", sku: "7699", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-7699-media-141810ce-2671-4722-b9e5-0f7a7167843c.png" },
              { name: "Esmalte Colorama Cobertura Intensificadora da Cor Nu", sku: "11611", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-11611-media-a2f772fc-d457-4fb4-a808-bff1e715ec83.png" },
            ],
          },
          {
            title: "Esmaltes cremosos",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "1 / 3",
            open: false,
            products: [
              { name: "Esmalte Risqué Natural Renda Nu", sku: "13156", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-13156-media-e40bc7fb-802c-4ef9-a0bc-282ea40d2576.png" },
              { name: "Esmalte Colorama Cremoso Leite Coco Nu", sku: "11613", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-11613-media-37813864-a6b2-4e74-b6f6-4ab03888c90b.png" },
              { name: "Esmalte Risqué Cremoso Bianco Purissi Nu", sku: "13113", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-13113-media-1d1b810e-83ff-48f0-9670-3fcafcd863aa.png" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-gm-intimus-linha",
      kind: "campaign",
      openable: true,
      title: "Combo PED Intimus: 4 referências (externo + interno) liberam bonificação.",
      coins: "190 moedas",
      expires: "Encerra em 15/07",
      progress: { label: "2 / 4 itens", pct: 50 },
      images: [IMG.intimusA, IMG.intimusA],
      extraCount: "+1",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Intimus — pacote obrigatório",
        description: "Externo fechado (suave + noturno, 2/2). Internos pendentes (0/2). Total 2/3 itens.",
        progress: { label: "2 / 4 itens no combo", pct: 50 },
        offerTitle: "Itens obrigatórios",
        offerSubtitle: "Mín. 1 pacote por SKU em cada bloco.",
        groups: [
          {
            title: "Externo com abas",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "2 / 2",
            open: true,
            products: [
              { name: "Absorvente Intimus Toda Protegida Suave com Abas 8un", sku: "5155", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-5155-media-cf312989-aa69-4bfa-9bd7-dcb421b10aa0.png" },
              { name: "Absorvente Intimus Toda Protegida Noturno Suave com Abas 8un", sku: "5159", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-5159-media-e692fe93-e120-47ed-8c8f-a3ece52c290e.png" },
            ],
          },
          {
            title: "Interno",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "0 / 2",
            open: false,
            products: [
              { name: "Absorvente Interno Intimus Médio 8un", sku: "5167", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-5167-media-f469cb61-ea5d-4e70-8680-763ef7f8dbe6.png" },
              { name: "Absorvente Interno Intimus Super 8un", sku: "5168", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-5168-media-86aa3b51-e9c5-4860-ab62-6ea1bfbe6481.png" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-gm-oral-care",
      kind: "campaign",
      openable: true,
      title: "PED higiene bucal: 4 SKUs Colgate/Closeup no pedido (1/4 hoje).",
      coins: "170 moedas",
      expires: "Encerra em 31/05",
      progress: { label: "1 / 4 itens", pct: 25 },
      images: [IMG.pasteA, IMG.pasteA],
      extraCount: "+2",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Higiene bucal — pacote AND",
        description: "Creme Tandy no carrinho (1/4); faltam kit viagem, Periogard e Closeup no mesmo pedido.",
        progress: { label: "1 / 4 itens no combo", pct: 25 },
        offerTitle: "Cremes e kits",
        offerSubtitle: "Todos os itens no mesmo pedido.",
        groups: [
          {
            title: "Colgate — cremes e kits",
            conditions: "Mín. 1 un. por SKU",
            groupProgress: "1 / 3",
            open: true,
            products: [
              { name: "Creme Dental Colgate Tandy Morango 50G com 2un", sku: "25985", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-25985-media-30d02020-92a1-4c43-b1ee-5d3ceb316197.png" },
              { name: "Kit Viagem Colgate Creme Dental + Enxaguante + Escova", sku: "28014", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-28014-media-e73e6702-e5b9-455a-9002-127d7ae7a546.png" },
              { name: "Kit Colgate Creme Dental Periogard 60G + Enxaguante 250ml", sku: "27215", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-27215-media-fa96c8d4-1288-4c5d-852b-d9b64caf31c4.png" },
            ],
          },
          {
            title: "Closeup",
            conditions: "Mín. 1 un.",
            groupProgress: "0 / 1",
            open: false,
            products: [
              { name: "Creme Dental Closeup White Now Ação Imediata 70G", sku: "30411", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-30411-media-8d5de9e6-aa94-47d5-af72-6744d2580bf7.png" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-gm-babysec-fraldas",
      kind: "campaign",
      openable: true,
      title: "Distribuição Babysec: positivar 3 tamanhos Galinha Pintadinha da lista.",
      coins: "195 moedas",
      expires: "Encerra em 20/06",
      progress: { label: "2 / 3 SKUs", pct: 67 },
      images: [IMG.fraldaA, IMG.fraldaA],
      extraCount: "+1",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Babysec — linha ultramega",
        description: "Ultrahiper G e ultramega XG vendidos; ultramega G pendente.",
        progress: { label: "2 / 3 SKUs", pct: 67 },
        offerTitle: "Fraldas Babysec",
        offerSubtitle: "Mín. 1 pacote por tamanho.",
        groups: [
          {
            title: "Ultrahiper",
            conditions: "Mín. 1 pacote por SKU",
            groupProgress: "1 / 2",
            open: true,
            products: [
              { name: "Fralda Babysec Galinha Pintadinha Ultrahiper Tam. G", sku: "24104", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-24104-media-3fb03402-6cec-497c-b636-bd375f5f5a80.png" },
              { name: "Fralda Babysec Galinha Pintadinha Ultrahiper Tam. XG", sku: "24105", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-24105-media-27220d7e-3d65-462f-b2ab-6c9b1a442283.png" },
            ],
          },
          {
            title: "Ultramega",
            conditions: "Mín. 1 pacote",
            groupProgress: "1 / 1",
            open: false,
            products: [
              { name: "Fralda Babysec Galinha Pintadinha Ultramega Tam. XG", sku: "24102", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-24102-media-1652e6bf-180b-455c-889f-6283f94231c0.png" },
            ],
          }
        ],
      }),
    },
    {
      id: "ped-gm-coloracao-mix",
      kind: "campaign",
      openable: true,
      title: "Meta PED coloração: R$ 344 em Koleston + Soft Color (hoje R$ 86).",
      coins: "225 moedas",
      expires: "Encerra em 30/06",
      progress: { label: "R$ 86 / R$ 344", pct: 25 },
      images: [IMG.koleston, IMG.koleston],
      extraCount: "+1",
      detail: withDetailProducts({
        programEyebrow: "Programa de excelência · PED",
        programTitle: "Coloração — Koleston & Soft Color",
        description: "Koleston 20 Preto vendido (R$ 86). Falta segunda referência Soft Color para fechar meta.",
        progress: { label: "R$ 86 / R$ 344", pct: 25 },
        offerTitle: "Tinturas elegíveis",
        offerSubtitle: "Mín. 2 SKUs distintos.",
        groups: [
          {
            title: "Koleston",
            conditions: "Mín. 1 SKU · meta bloco R$ 220",
            groupProgress: "1 / 2 · R$ 86",
            open: true,
            products: [
              { name: "Tintura Koleston 20 Preto", sku: "12999", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-12999-media-a7c2a6ae-c01f-476d-9139-36411d4bd898.png" },
              { name: "Tintura Koleston 40 Castanho Médio", sku: "13001", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-13001-media-ee7b6dd2-f36e-4bae-9b4c-84ac962dcc3d.png" },
            ],
          },
          {
            title: "Soft Color",
            conditions: "Mín. 1 SKU · meta bloco R$ 124",
            groupProgress: "0 / 1 · R$ 0",
            open: false,
            products: [
              { name: "Soft Color 20 Preto", sku: "13301", imageUrl: "https://blobs.isthmus.api.br/imagens/189-Produto-13301-media-7e81e9ac-55b1-4d53-93ac-e97716a38e9d.png" },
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
      case "ped-gm-unhas-lista":
        patch = {
          title: "Gama beauty PED: merchandise 5 nail list items.",
          coins: "200 coins",
          expires: "Ends 30/06",
          progress: { label: "3 / 5 SKUs", pct: 60 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Nails — Isthmus list",
            description: "Remover plus four polishes. Farmax, Colorama nu, Risque natural done (3/5).",
            progress: { label: "3 / 5 SKUs merchandised", pct: 60 },
            offerTitle: "Lista unhas",
            offerSubtitle: "Mín. 1 un. por SKU em cada bloco.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-gm-intimus-linha":
        patch = {
          title: "Intimus PED combo: 4 references (external + internal) unlock reward.",
          coins: "190 coins",
          expires: "Ends 15/07",
          progress: { label: "2 / 4 items", pct: 50 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Intimus — required bundle",
            description: "External block closed (2/2). Internal block pending (0/2). Total 2/4.",
            progress: { label: "2 / 4 items in combo", pct: 50 },
            offerTitle: "Itens obrigatórios",
            offerSubtitle: "Mín. 1 pacote por SKU em cada bloco.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-gm-oral-care":
        patch = {
          title: "Oral care PED: 4 Colgate/Closeup SKUs in order (1/4 today).",
          coins: "170 coins",
          expires: "Ends 31/05",
          progress: { label: "1 / 4 items", pct: 25 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Oral care — AND bundle",
            description: "Tandy toothpaste in cart (1/4); travel kit, Periogard kit and Closeup still missing in the same order.",
            progress: { label: "1 / 4 items in combo", pct: 25 },
            offerTitle: "Cremes e kits",
            offerSubtitle: "Todos os itens no mesmo pedido.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-gm-babysec-fraldas":
        patch = {
          title: "Babysec distribution: merchandise 3 Galinha Pintadinha sizes.",
          coins: "195 coins",
          expires: "Ends 20/06",
          progress: { label: "2 / 3 SKUs", pct: 67 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Babysec — ultramega line",
            description: "Ultrahiper G and ultramega XL sold; ultramega G pending.",
            progress: { label: "2 / 3 SKUs", pct: 67 },
            offerTitle: "Fraldas Babysec",
            offerSubtitle: "Mín. 1 pacote por tamanho.",
            groups: localizeGroups(ptGroups, ptGroups.map((g) => ({
              title: g.title,
              conditions: g.conditions,
              groupProgress: g.groupProgress,
              open: g.open,
            }))),
          }),
        };
        break;
      case "ped-gm-coloracao-mix":
        patch = {
          title: "Hair color PED target: R$ 344 in Koleston + Soft Color (R$ 86 today).",
          coins: "225 coins",
          expires: "Ends 30/06",
          progress: { label: "R$ 86 / R$ 344", pct: 25 },
          detail: withDetailProducts({
            programEyebrow: "Excellence program · PED",
            programTitle: "Hair color — Koleston & Soft Color",
            description: "Koleston 20 Black sold (R$ 86). Need second Soft Color SKU to hit target.",
            progress: { label: "R$ 86 / R$ 344", pct: 25 },
            offerTitle: "Tinturas elegíveis",
            offerSubtitle: "Mín. 2 SKUs distintos.",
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
