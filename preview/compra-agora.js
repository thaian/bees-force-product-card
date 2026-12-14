const { resolveForCard, extractPack, mockPrices, mockStock, initCatalogList } = ProductCardPreview;

function rowToCard(row, index) {
  const attrs = ProductCardAttributes.buildDynamicAttributes(row);

  const prices = mockPrices(row.ean);
  const unit = ProductCardI18n.formatMockUnitPrice(row.ean || row.sku || String(index));
  const seed = row.ean || row.sku || String(index);
  const hasTask = ProductCardIcons.hasMockTaskTag(seed);
  const hasPromo = index % 7 === 0;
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
    name: row.nome,
    ...resolveForCard(row),
    seller: "Compra Agora",
    imageUrl: row.imagem_url,
    attrs: attrs.slice(0, 3),
    tags: tags.length ? tags : undefined,
    dealCue,
    discount,
    limits,
    total: prices.total,
    unit,
    last:
      index % 4 === 0
        ? ProductCardI18n.formatLastPurchaseFromParts((index % 5) + 1, (index % 9) + 1)
        : "",
    stock: mockStock(row.ean || String(index)),
    qty: 0,
  };
}

ProductCardI18n.initLangSwitch("compra");

initCatalogList({
  csvPath: "data/compra-agora-produtos.csv",
  use3tpm: false,
  statusKey: "compraStatus",
  disclaimerKey: "disclaimerCompra",
  showcaseLimit: 16,
  searchLimit: 30,
  rowFilter: (row) => Boolean(row.nome && (row.ean || row.sku) && row.imagem_url),
  searchHaystack: (row) => [row.nome, row.sku, row.ean, row.url].join(" "),
  rowToCard,
});
