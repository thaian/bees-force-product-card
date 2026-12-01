# Force product card — preview unificado

**Entrada canônica** do pacote. Um HTML, **seletor de parceiro** no header (`preview/partner-manifest.json`).

- Padrão: **Nenhum** — PED demo, catálogo vazio até **Iniciar pedido**
- Donizete / Gama: fluxo PED + catálogo variant-level
- Okajima, Nestlé, …: showcase (lista direta no frame)
- Labs: sample Figma, variant selector, promo

```bash
cd ..   # bees-force-new-product-card
./variant-attrs-shell/serve.command
# http://127.0.0.1:8767/variant-attrs-shell/index.html?partner=donizete
```

## Novo parceiro

1. Pipeline em `skills/partner-catalog-variant-attrs/`
2. Export → `data/partners/{slug}/portfolio-produtos.csv`
3. `node scripts/register-partner-manifest.mjs --id {slug} --label "…" --csv data/partners/{slug}/portfolio-produtos.csv`

PED opcional: `pedTasksScript` ou `pedTasks` no manifest.