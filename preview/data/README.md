# Partner catalog data (static preview)

Dynamic attribute cells follow
`design/norma-agent/projects/bees-force/bees-force-new-product-card/specs-details/pilot-class-attribute-mapping.md`
(pilot labels per class) with D008 fallback — packaging, volume, units per pack —
when class is not inferred. Logic lives in `product-card-attributes.js`.

**Portfolio tabs (`index.html`).** Partner chips load from `preview/partner-registry.js`.
Catalog-class partners use `preview/data/*.csv`; Vila Nova and Donizete use variant
CSVs under `*-variant-attrs/data/`. Agnostic shell (empty catalog): `variant-attrs-shell/`.
Full PED flow reference: `donizete-variant-attrs/` (link
from hub on those tabs).

Portfolio CSV rows are grouped with `product-card-3tpm.js` (flat SKU name → Product
title + Item pills such as `C/8`, `L16P15`). The showcase favors multi-item families;
single SKUs render without a variant row.

| File | Page | Columns |
|------|------|---------|
Display: **SKU** = item/vendor code (`Cód.:`, `sku` column, image id, or non–13-digit `ean`);
**EAN** = GTIN-13 only (`product-card-identifiers.js` → `resolveForCard`).

| `okajima-portfolio-produtos.csv` | `index.html` (tab Okajima) | `nome`, `ean`, `marca`, `categoria`, `fornecedor`, `imagem_url` |
| `nestle-philippines-portfolio-produtos.csv` | `index.html` (tab Nestlé) · `nestle-philippines.html` | same as Okajima |
| `delizia-portfolio-produtos.csv` | `index.html` (tab Delizia) · `delizia.html` | same as Okajima |
| `haleon-portfolio-produtos.csv` | `index.html` (tab Haleon) · `haleon.html` | same as Okajima |
| `lwc-portfolio-produtos.csv` | `index.html` (tab LWC) · `lwc.html` | same as Okajima |
| `vila-nova-portfolio-produtos.csv` | `index.html` (tab Vila Nova) | same as Okajima |
| `compra-agora-produtos.csv` | `compra-agora.html` | `nome`, `sku`, `ean`, `url`, `imagem_url` |

Refresh from source when exports change:

```bash
cp "/path/to/okajima-portfolio-produtos.csv" \
  design/prototypes/bees-force/bees-force-new-product-card/preview/data/

cp "/path/to/compra-agora-produtos.csv" \
  design/prototypes/bees-force/bees-force-new-product-card/preview/data/

cp "/path/to/nestle-philippines-portfolio-produtos.csv" \
  design/prototypes/bees-force/bees-force-new-product-card/preview/data/

cp "/path/to/delizia-portfolio-produtos.csv" \
  design/prototypes/bees-force/bees-force-new-product-card/preview/data/

cp "/path/to/haleon-portfolio-produtos.csv" \
  design/prototypes/bees-force/bees-force-new-product-card/preview/data/

cp "/path/to/lwc-portfolio-produtos.csv" \
  design/prototypes/bees-force/bees-force-new-product-card/preview/data/
```
