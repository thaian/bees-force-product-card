const { resolveForCard, mockPrices, mockStock, initCatalogList, with3tpmGroup } =
  ProductCardPreview;

function rowToCardInner(row, index, extra = {}) {
  const attrs = ProductCardAttributes.buildDynamicAttributes(row);

  const prices = mockPrices(row.ean);
  const unit = ProductCardI18n.formatMockUnitPrice(row.ean);
  const hasTask = ProductCardIcons.hasMockTaskTag(row.ean);
  const hasPromo = index % 5 === 0;
  const tags = [];
  if (hasTask) tags.push("Task");
  let discount = null;
  let limits = null;
  let dealCue;
  if (hasPromo) {
    if (tags.length) {
      tags.push("discount");
      dealCue = false;
    } else {
      discount = true;
      limits = "promo";
    }
  }

  return {
    name: extra.productDisplayName ?? row.nome,
    ...resolveForCard(row),
    seller: row.fornecedor || "NESTLE",
    imageUrl: row.imagem_url,
    attrs: attrs.slice(0, 3),
    tags: tags.length ? tags : undefined,
    dealCue,
    discount,
    limits,
    total: prices.total,
    unit,
    last:
      index % 3 === 0
        ? ProductCardI18n.formatLastPurchaseFromParts((index % 5) + 1, (index % 9) + 1)
        : "",
    stock: mockStock(row.ean),
    qty: 0,
  };
}

function rowToCard(row, index, ctx = {}) {
  if (ctx.group) return with3tpmGroup(rowToCardInner, row, index, ctx.group);
  return rowToCardInner(row, index, ctx);
}

ProductCardI18n.initLangSwitch("nestle");

initCatalogList({
  csvPath: "data/nestle-philippines-portfolio-produtos.csv",
  statusKey: "nestleStatus",
  disclaimerKey: "disclaimerNestle",
  showcaseLimit: 16,
  searchLimit: 30,
  rowFilter: (row) => Boolean(row.nome && row.ean),
  searchHaystack: (row) =>
    [row.nome, row.ean, row.marca, row.categoria, row.fornecedor].join(" "),
  rowToCard,
});
