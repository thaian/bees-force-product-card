/**
 * Portfolio Tasks mock — Figma 75ujxScpbSj3k6RqMH6bqU (nodes 2:3908 list, 2:4285 detail).
 */
globalThis.ForcePortfolioTasksData = (() => {
  const VISIT = {
    clientName: "Dylan's Place",
    visitId: "485462249",
    timer: "00:03",
    progressTasks: "0/5",
    coinsEarned: "+0 moedas",
  };

  const TASKS = [
    {
      id: "lemora-lemon-soda",
      kind: "product",
      openable: false,
      productName: "Lemora Lemon Soda",
      sku: "4076123",
      pack: "1x12 units",
      volume: "330ml",
      price: "R$33,12",
      unitPrice: "R$2,76/can",
      coins: "250 coins",
      expires: "Expires on May 31",
      progress: { label: "1,49 / 15 hl", pct: 10 },
      image: "product-lemora.png",
    },
    {
      id: "frutello-distribution",
      kind: "campaign",
      openable: true,
      title: "Maximize Frutello Juice distribution with any product from the list.",
      coins: "250 coins",
      expires: "Expires on May 31",
      progress: { label: "R$200 / R$1.000", pct: 10 },
      images: ["product-frutello-a.png", "product-frutello-b.png"],
      extraCount: "+1",
      detail: {
        programEyebrow: "Excellence program",
        programTitle: "Frutello Excellence Program",
        description: "Complete sales of listed Frutello Juice products to maximize distribution.",
        progress: { label: "200 / 1.000 products", pct: 20 },
        offerTitle: "Offer conditions",
        offerSubtitle: "Choose a single product per group.",
        groups: [
          {
            title: "Group 1",
            conditions: "Min. 4 units",
            groupProgress: "0 / 4",
            open: true,
          },
        ],
      },
    },
    {
      id: "frutello-products",
      kind: "campaign",
      openable: true,
      title: "Maximize Frutello Juice distribution with any product from the list.",
      coins: "250 coins",
      expires: "Expires on May 31",
      progress: { label: "200 / 1.000 products", pct: 10 },
      images: ["product-frutello-a.png", "product-frutello-b.png"],
      extraCount: "+1",
      detail: {
        programEyebrow: "Excellence program",
        programTitle: "Frutello Excellence Program",
        description: "Complete sales of listed Frutello Juice products to maximize distribution.",
        progress: { label: "200 / 1.000 products", pct: 20 },
        offerTitle: "Offer conditions",
        offerSubtitle: "Choose a single product per group.",
        groups: [{ title: "Group 1", conditions: "Min. 4 units", groupProgress: "0 / 4", open: true }],
      },
    },
    {
      id: "frutello-revenue",
      kind: "campaign",
      openable: true,
      title: "Maximize Frutello Juice distribution with any product from the list.",
      coins: "250 coins",
      expires: "Expires on May 31",
      progress: { label: "R$200 / R$1.000", pct: 10 },
      images: ["product-frutello-a.png", "product-frutello-b.png"],
      extraCount: "+1",
      detail: {
        programEyebrow: "Excellence program",
        programTitle: "Frutello Excellence Program",
        description: "Complete sales of listed Frutello Juice products to maximize distribution.",
        progress: { label: "200 / 1.000 products", pct: 20 },
        offerTitle: "Offer conditions",
        offerSubtitle: "Choose a single product per group.",
        groups: [{ title: "Group 1", conditions: "Min. 4 units", groupProgress: "0 / 4", open: true }],
      },
    },
  ];

  return { visit: VISIT, tasks: TASKS };
})();