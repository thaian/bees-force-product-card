const { resolveForCard, mockPrices, mockStock, initCatalogList, with3tpmGroup } =
  ProductCardPreview;

function rowToCardInner(row, index, extra = {}) {
  const attrs = ProductCardAttributes.buildDynamicAttributes(row);
  const prices = mockPrices(row.ean);
  const unit = ProductCardI18n.formatMockUnitPrice(row.ean);
  const hasTask = ProductCardIcons.hasMockTaskTag(row.ean);
  return {
    name: extra.productDisplayName ?? row.nome,
    ...resolveForCard(row),
    seller: row.fornecedor || "HALEON",
    imageUrl: row.imagem_url,
    attrs: attrs.slice(0, 3),
    tags: hasTask ? ["Task"] : undefined,
    total: prices.total,
    unit,
    last:
      index % 2 === 0
        ? ProductCardI18n.formatLastPurchaseFromParts(2, 4)
        : "",
    stock: mockStock(row.ean),
    qty: 0,
  };
}

function rowToCard(row, index, ctx = {}) {
  if (ctx.group) return with3tpmGroup(rowToCardInner, row, index, ctx.group);
  return rowToCardInner(row, index, ctx);
}

ProductCardI18n.initLangSwitch("haleon");

initCatalogList({
  csvPath: "data/haleon-portfolio-produtos.csv",
  statusKey: "haleonStatus",
  disclaimerKey: "disclaimerHaleon",
  showcaseLimit: 16,
  searchLimit: 30,
  rowFilter: (row) => Boolean(row.nome && row.ean),
  searchHaystack: (row) =>
    [row.nome, row.ean, row.marca, row.categoria, row.fornecedor].join(" "),
  rowToCard,
});
