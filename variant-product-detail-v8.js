/**
 * Force V8 product detail page for the mobile-only catalogue modules.
 * The card remains the entry point; this page owns the selected product state.
 */
const VariantProductDetailV8 = (() => {
  const V8_SCRIPT_URL = document.currentScript?.src || location.href;
  const V8_ASSET_ROOT = new URL("pdp-assets/", V8_SCRIPT_URL).href;
  const studyEnabled = new URLSearchParams(location.search).get("study") === "1";
  const heatmapEnabled = new URLSearchParams(location.search).get("heatmap") === "1";
  let detailNode = null;
  let activeCard = null;
  let activeCardNode = null;
  let lastFocusedNode = null;
  let state = null;
  let cartNode = null;
  let cartLastFocusedNode = null;
  const cartQuantities = new Map();
  const cartProducts = new Map();
  const PDP_LABELS = {
    "Single Serving Size": "Tamanho da porção",
    "Pack Size": "Tamanho da embalagem",
    "Storage Type": "Tipo de armazenamento",
    "Shelf Life": "Validade",
    "Packaging Type": "Tipo de embalagem",
    "Ice Cream Type": "Tipo de sorvete",
    Flavor: "Sabor",
    "Dietary Restrictions": "Restrições alimentares",
    "Caloric Content": "Conteúdo calórico",
    "Pack of": "Quantidade por embalagem",
    Color: "Cor",
    Usage: "Uso",
    "Tools Type": "Tipo de ferramenta",
    "Surface Compatibility": "Compatibilidade de superfície",
    "Product Width": "Largura do produto",
    "Product Length": "Comprimento do produto",
    "Product Height": "Altura do produto",
    Material: "Material",
    Features: "Características",
    "Designed for Commercial Use": "Uso comercial",
    Capacity: "Capacidade",
    "Strength Capacity": "Capacidade de resistência",
    Size: "Tamanho",
    "Is Refill": "É refil",
    Drawstring: "Com cordão",
  };
  const PDP_TAGS = {
    Discount: "Desconto",
    Promo: "Promoção",
    Deal: "Oferta",
  };

  function asset(fileName) {
    return `${V8_ASSET_ROOT}${encodeURIComponent(fileName)}`;
  }

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character]));
  }

  function cardKey(card) {
    return String(card?.catalogRow?.codigo_produto || card?.sku || card?.ean || "").trim();
  }

  function setCardNodeQuantity(cardNode, quantity) {
    const quantifier = cardNode?.querySelector(".quantifier");
    if (typeof quantifier?.__setQuantity === "function") {
      quantifier.__setQuantity(quantity);
      return;
    }
    const value = cardNode?.querySelector(".quantifier__value");
    if (value) value.textContent = String(quantity);
  }

  function rememberCardQuantity(card, quantity) {
    const key = cardKey(card);
    if (!key) return;
    const safeQuantity = Math.max(0, Number(quantity) || 0);
    cartQuantities.set(key, safeQuantity);
    cartProducts.set(key, {
      sku: card?.catalogRow?.codigo_produto || card?.sku || key,
      ean: card?.catalogRow?.ean || card?.ean || "",
      name: card?.name || "",
      total: card?.total || "",
      unit: card?.unit || "",
    });
    if (card) card.qty = safeQuantity;
  }

  function rememberCardNode(cardNode, card) {
    const key = cardKey(card);
    if (!key) return "";
    cardNode.dataset.cartKey = key;
    const quantity = cartQuantities.has(key) ? cartQuantities.get(key) : card?.qty;
    rememberCardQuantity(card, quantity);
    return key;
  }

  function cartSnapshot() {
    return [...cartProducts.entries()]
      .map(([key, product]) => ({
        ...product,
        cartKey: key,
        sku: product.sku || key,
        quantity: cartQuantities.get(key) || 0,
      }))
      .filter((item) => item.quantity > 0);
  }

  function ensureCartNode() {
    if (cartNode) return cartNode;
    const phone = document.querySelector(".phone--force-catalog");
    if (!phone) return null;
    cartNode = document.createElement("section");
    cartNode.className = "variant-cart";
    cartNode.hidden = true;
    cartNode.setAttribute("role", "dialog");
    cartNode.setAttribute("aria-modal", "true");
    cartNode.setAttribute("aria-labelledby", "variant-cart-title");
    cartNode.addEventListener("click", handleCartClick);
    cartNode.addEventListener("keydown", handleCartKeydown);
    phone.append(cartNode);
    return cartNode;
  }

  function setCartQuantity(key, quantity, client, action) {
    const safeQuantity = Math.min(999, Math.max(0, Number(quantity) || 0));
    const product = cartProducts.get(key);
    if (!product) return;
    const cartContent = cartNode?.querySelector(".variant-cart__content");
    const previousScrollTop = cartContent?.scrollTop || 0;

    cartQuantities.set(key, safeQuantity);
    const cardNode = [...document.querySelectorAll(".product-card")]
      .find((node) => cardKey(node.__variantCard) === key);
    const card = cardNode?.__variantCard;
    if (card) {
      card.qty = safeQuantity;
      setCardNodeQuantity(cardNode, safeQuantity);
    }
    if (activeCard && cardKey(activeCard) === key) {
      activeCard.qty = safeQuantity;
      if (state) state.quantity = safeQuantity;
      renderAndSync();
    }

    syncCartIndicator();
    renderCart();
    const nextCartContent = cartNode?.querySelector(".variant-cart__content");
    if (nextCartContent) nextCartContent.scrollTop = previousScrollTop;
    studyEvent(action, "quantity_picker", {
      ...client,
      surface: "cart",
      sku: key,
      quantity: safeQuantity,
      cartItems: cartSnapshot(),
    });
  }

  function renderCart() {
    if (!cartNode) return;
    const items = cartSnapshot();
    const firstPricedItem = items.find((item) => item.total);
    const subtotal = items.reduce(
      (total, item) => total + parseMoney(item.total) * item.quantity,
      0,
    );
    const itemMarkup = items.length
      ? `<ul class="variant-cart__items">${items.map((item) => `
          <li class="variant-cart__item" data-cart-key="${esc(item.cartKey)}">
            <div class="variant-cart__item-details">
              <div class="variant-cart__item-heading">
                <strong>${esc(item.name || "Produto")}</strong>
                <button type="button" class="variant-cart__remove" data-cart-action="remove" data-cart-key="${esc(item.cartKey)}" aria-label="Remover ${esc(item.name || "produto")}">
                  <img src="icons/icon-trash.svg" width="16" height="16" alt="" aria-hidden="true" />
                </button>
              </div>
              <span class="variant-cart__item-meta"><b>${esc(item.sku)}</b> · EAN ${esc(item.ean || "Não disponível")}</span>
            </div>
            <div class="variant-cart__item-controls">
              <div class="variant-cart__price-and-counter">
                <span class="variant-cart__unit-price">${money(parseMoney(item.total), item.total)} <em>x ${item.quantity}</em></span>
                <div class="variant-cart__counter" role="group" aria-label="Quantidade de ${esc(item.name || "produto")}">
                  <button type="button" class="variant-cart__counter-button" data-cart-action="decrement" data-cart-key="${esc(item.cartKey)}" aria-label="${item.quantity <= 1 ? "Remover produto" : "Diminuir quantidade"}">
                    <img src="icons/icon-minus.svg" width="12" height="12" alt="" aria-hidden="true" />
                  </button>
                  <output class="variant-cart__quantity" aria-live="polite">${item.quantity}</output>
                  <button type="button" class="variant-cart__counter-button" data-cart-action="increment" data-cart-key="${esc(item.cartKey)}" aria-label="Aumentar quantidade"${item.quantity >= 999 ? " disabled" : ""}>
                    <img src="icons/icon-plus.svg" width="12" height="12" alt="" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <strong class="variant-cart__line-total">${money(parseMoney(item.total) * item.quantity, item.total)}</strong>
            </div>
          </li>
        `).join("")}</ul>`
      : `<p class="variant-cart__empty">Seu carrinho está vazio.</p>`;
    cartNode.innerHTML = `
      <div class="variant-cart__status" aria-hidden="true"><span>9:30</span><span>100%</span></div>
      <div class="variant-cart__offline">
        <div class="variant-cart__offline-copy">
          <span class="variant-cart__offline-label"><i></i>Modo offline</span>
          <span>Última sincronização: há 2 horas</span>
        </div>
        <button type="button" class="variant-cart__deactivate" aria-label="Desativar modo offline">Desativar</button>
      </div>
      <header class="variant-cart__header">
        <strong>Fazer pedido</strong>
        <button type="button" class="variant-cart__close" data-cart-action="close" aria-label="Fechar carrinho">×</button>
      </header>
      <main class="variant-cart__content">
        <div class="variant-cart__intro">
          <button type="button" class="variant-cart__back" data-cart-action="close" aria-label="Voltar para o catálogo"><span aria-hidden="true">←</span></button>
          <div>
            <h2 id="variant-cart-title">Resumo do carrinho</h2>
            <span>Nome do POC</span>
          </div>
        </div>
        <div class="variant-cart__subtotal"><span>Subtotal</span><strong>${money(subtotal, firstPricedItem?.total || "")}</strong></div>
        ${itemMarkup}
      </main>
      <footer class="variant-cart__footer">
        <button type="button" class="variant-cart__next" data-cart-action="next">Próxima Tarefa</button>
      </footer>
    `;
  }

  function openCart(client = {}) {
    const node = ensureCartNode();
    if (!node) return;
    cartLastFocusedNode = document.activeElement;
    renderCart();
    node.hidden = false;
    if (detailNode && !detailNode.hidden) {
      detailNode.inert = true;
    } else {
      const scroll = document.querySelector(".phone__scroll");
      if (scroll) scroll.inert = true;
    }
    studyEvent("cart_open", "cart", { ...client, cartItems: cartSnapshot() });
    node.querySelector(".variant-cart__back")?.focus();
  }

  function closeCart() {
    if (!cartNode || cartNode.hidden) return;
    cartNode.hidden = true;
    if (detailNode && !detailNode.hidden) {
      detailNode.inert = false;
    } else {
      const scroll = document.querySelector(".phone__scroll");
      if (scroll) scroll.inert = false;
    }
    cartLastFocusedNode?.focus?.();
    cartLastFocusedNode = null;
  }

  function resetCart() {
    if (cartNode && !cartNode.hidden) closeCart();
    if (detailNode && !detailNode.hidden) close();
    cartQuantities.clear();
    cartProducts.clear();
    document.querySelectorAll(".product-card").forEach((node) => {
      if (node.__variantCard) node.__variantCard.qty = 0;
      setCardNodeQuantity(node, 0);
    });
    state = null;
    activeCard = null;
    activeCardNode = null;
    syncCartIndicator();
  }

  function handleCartClick(event) {
    const control = event.target.closest("[data-cart-action]");
    const action = control?.dataset.cartAction;
    if (action === "close") {
      closeCart();
      return;
    }
    if (action === "increment" || action === "decrement" || action === "remove") {
      const key = control.dataset.cartKey;
      const current = cartQuantities.get(key) || 0;
      const next = action === "increment"
        ? current + 1
        : action === "remove"
          ? 0
          : current - 1;
      setCartQuantity(key, next, {
        clientX: event.clientX,
        clientY: event.clientY,
      }, action === "increment" ? "quantity_increment" : "quantity_decrement");
      return;
    }
    if (action === "next") {
      if (studyEnabled) {
        studyEvent("cart_tap", "cart_next_task", {
          clientX: event.clientX,
          clientY: event.clientY,
          cartItems: cartSnapshot(),
        });
      } else {
        resetCart();
      }
    }
  }

  function handleCartKeydown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeCart();
      return;
    }
    if (event.key !== "Tab" || !cartNode) return;
    const focusable = [...cartNode.querySelectorAll("button:not([disabled])")];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function studyEvent(action, target, extra = {}) {
    if (!studyEnabled || window.parent === window) return;
    const phone = document.querySelector(".phone--force-catalog");
    const rect = phone?.getBoundingClientRect();
    const surface = extra.surface || (detailNode && !detailNode.hidden ? "pdp" : "plp");
    window.parent.postMessage(
      {
        type: "variant-study-event",
        action,
        target,
        surface,
        x: heatmapEnabled && extra.clientX != null && rect ? (extra.clientX - rect.left) / rect.width : null,
        y: heatmapEnabled && extra.clientY != null && rect ? (extra.clientY - rect.top) / rect.height : null,
        sku: extra.sku || activeCard?.catalogRow?.codigo_produto || activeCard?.sku || null,
        quantity: extra.quantity ?? (surface === "pdp" ? state?.quantity ?? null : null),
        cartItems: extra.cartItems || null,
        sentAt: Date.now(),
      },
      "*",
    );
  }

  function parseMoney(value) {
    const text = String(value ?? "").trim();
    const numeric = text.replace(/[^\d,.-]/g, "");
    if (!numeric) return 0;
    const normalized = numeric.includes(",")
      ? numeric.replace(/\./g, "").replace(",", ".")
      : numeric;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function money(value, source = "") {
    const currency = String(source).includes("R$") ? "BRL" : "USD";
    const amount = Number(value) || 0;
    const locale = currency === "BRL" ? "pt-BR" : "en-US";
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).format(amount);
  }

  function cardAttributes(card) {
    const row = card?.catalogRow || {};
    const source = Array.isArray(card?.attrs) && card.attrs.length
      ? card.attrs
      : [
        row.attr_name_1 && row.attr_value_1 ? { label: row.attr_name_1, value: row.attr_value_1 } : null,
        row.attr_name_2 && row.attr_value_2 ? { label: row.attr_name_2, value: row.attr_value_2 } : null,
        row.attr_name_3 && row.attr_value_3 ? { label: row.attr_name_3, value: row.attr_value_3 } : null,
      ].filter(Boolean);

    return source
      .map((entry, index) => {
        if (entry && typeof entry === "object") {
          return {
            label: translateLabel(entry.label || entry.name || `Atributo ${index + 1}`),
            value: entry.value || entry.text || "Não disponível",
          };
        }
        return { label: "Atributo", value: entry };
      })
      .filter((entry) => String(entry.value ?? "").trim());
  }

  function cardTags(card) {
    const tags = Array.isArray(card?.tags) ? card.tags : [];
    if (card?.discount && !tags.some((tag) => /discount/i.test(tag))) tags.push("Discount");
    if (card?.limits === "promo" && !tags.some((tag) => /promo/i.test(tag))) tags.push("Promo");
    if (card?.dealCue && !tags.some((tag) => /deal/i.test(tag))) tags.push("Deal");
    return [...new Set(tags.filter(Boolean).map((tag) => PDP_TAGS[String(tag)] || String(tag)))];
  }

  function translateLabel(label) {
    const text = String(label ?? "").trim();
    return PDP_LABELS[text] || text;
  }

  function translateAttributeList(value) {
    return String(value ?? "")
      .split("|")
      .map((entry) => translateLabel(entry))
      .filter(Boolean)
      .join(" · ");
  }

  function valueFromRow(row, keys) {
    for (const key of keys) {
      const value = row?.[key];
      if (value != null && String(value).trim()) return String(value).trim();
    }
    return "Não disponível";
  }

  function attributeValue(attributes, labels) {
    const match = attributes.find(({ label }) => labels.some((term) => String(label).toLowerCase().includes(term)));
    return match?.value || "Não disponível";
  }

  function productRows(card) {
    const row = card?.catalogRow || {};
    const attributes = cardAttributes(card);
    return [
      { label: "Marca", value: valueFromRow(row, ["marca"]) !== "Não disponível" ? row.marca : card.seller },
      { label: "ID interno", value: card.sku },
      { label: "EAN", value: card.ean },
      { label: "Volume", value: attributeValue(attributes, ["volume", "size", "serving", "tamanho", "porção"]) },
      { label: "Embalagem", value: card.containerDescription || attributeValue(attributes, ["pack", "package", "embalagem"]) },
      { label: "Categoria", value: valueFromRow(row, ["class_leaf", "categoria"]) },
      ...attributes,
    ].map(({ label, value }) => ({ label, value: value || "Não disponível" }));
  }

  function additionalRows(card) {
    const row = card?.catalogRow || {};
    const tags = cardTags(card);
    return [
      { label: "Vendedor", value: card.seller },
      { label: "Última compra", value: card.last },
      { label: "Estoque", value: card.stock },
      { label: "Tags comerciais", value: tags.length ? tags.join(", ") : "Não disponível" },
      { label: "Variações", value: Array.isArray(card.variants) && card.variants.length ? card.variants.join(", ") : "Não disponível" },
      { label: "Atributos do produto", value: translateAttributeList(row.attrs_product_level) },
    ].map(({ label, value }) => ({ label, value: value || "Não disponível" }));
  }

  function tableMarkup(rows) {
    return `<table class="v8-pdp-info-table"><tbody>${
      rows.map(({ label, value }) => `
        <tr><th scope="row">${esc(label)}</th><td>${esc(value)}</td></tr>
      `).join("")
    }</tbody></table>`;
  }

  function imageMarkup(card) {
    if (card?.imageUrl) {
      return `<img class="v8-pdp-product-image__asset" src="${esc(card.imageUrl)}" alt="${esc(card.name)}" />`;
    }
    return `<img class="v8-pdp-product-image__asset v8-pdp-product-image__asset--placeholder" src="${asset("package.svg")}" alt="" aria-hidden="true" />`;
  }

  function tagsMarkup(card) {
    const tags = cardTags(card);
    return tags.length
      ? `<div class="v8-pdp-tags" aria-label="Tags comerciais">${tags.map((tag) => `<span>${esc(tag)}</span>`).join("")}</div>`
      : "";
  }

  function variantsMarkup(card) {
    if (!Array.isArray(card?.variants) || !card.variants.length) return "";
    return `<div class="v8-pdp-variants">
      <strong>Variações</strong>
      <div class="v8-pdp-variant-list" role="list">
        ${card.variants.map((variant, index) => `
          <button type="button" class="${index === Number(card.selectedVariant || 0) ? "is-selected" : ""}" data-detail-action="select-variant" data-variant-index="${index}" aria-pressed="${index === Number(card.selectedVariant || 0)}">${esc(variant)}</button>
        `).join("")}
      </div>
    </div>`;
  }

  function accordionMarkup(id, label, icon, content, className = "") {
    const isOpen = state.accordion === id;
    const contentId = `v8-pdp-section-${id}`;
    return `<section class="v8-pdp-accordion${isOpen ? " is-open" : ""}">
      <button class="v8-pdp-accordion-trigger ${className}" type="button" data-detail-action="toggle-accordion" data-section="${id}" aria-expanded="${isOpen}" aria-controls="${contentId}">
        <span class="v8-pdp-accordion-label"><img src="${asset(icon)}" width="20" height="20" alt="" aria-hidden="true" /><strong>${label}</strong></span>
        <img class="v8-pdp-accordion-chevron" src="${asset("chevron up.svg")}" width="20" height="20" alt="" aria-hidden="true" />
      </button>
      <div id="${contentId}" class="v8-pdp-accordion-content" ${isOpen ? "" : "hidden"}>${content}</div>
    </section>`;
  }

  function accordionContent(card, id) {
    const row = card?.catalogRow || {};
    if (id === "bonus-products") {
      return `<div class="v8-pdp-bonus-content">
        <p>Selecione a quantidade de produtos para oferecer gratuitamente ao POC. O valor será descontado da fonte de bonificação selecionada.</p>
        <div class="v8-pdp-bonus-row">
          <div><span>Valor total da dedução</span><strong>${money(parseMoney(card.total) * Math.max(1, state.bonusQuantity), card.total)}</strong></div>
          <div class="v8-pdp-quantity">
            <button type="button" data-detail-action="decrement-bonus" aria-label="Diminuir produtos de bonificação">−</button>
            <strong>${state.bonusQuantity}</strong>
            <button type="button" data-detail-action="increment-bonus" aria-label="Aumentar produtos de bonificação">+</button>
          </div>
        </div>
        <div class="v8-pdp-bonus-source">Fonte da bonificação: <strong>A confirmar</strong></div>
      </div>`;
    }
    if (id === "tasks") {
      return `<div class="v8-pdp-task-list">
        <article class="v8-pdp-task-card">
          <strong>Detalhes da tarefa a confirmar</strong>
          <span>A configuração da tarefa ainda não está disponível.</span>
        </article>
      </div>`;
    }
    if (id === "purchase-drivers") {
      return `<article class="v8-pdp-purchase-card">
        <header><div><strong>Motivos de compra</strong><span>Detalhes dos motivos de compra a confirmar.</span></div>
          <button type="button" data-detail-action="toggle-purchase-driver" aria-expanded="${state.purchaseDriverOpen}" aria-label="${state.purchaseDriverOpen ? "Recolher motivos de compra" : "Expandir motivos de compra"}">
            <img src="${asset("chevron up.svg")}" width="20" height="20" alt="" aria-hidden="true" />
          </button>
        </header>
        ${state.purchaseDriverOpen ? `<div class="v8-pdp-purchase-rows"><div><span>Detalhes</span><strong>Não disponível</strong></div></div>` : ""}
      </article>`;
    }
    if (id === "product-description") {
      return `<p class="v8-pdp-description">${esc(valueFromRow(row, ["description", "descricao", "descricao_produto"]))}</p>`;
    }
    if (id === "product-details") return tableMarkup(productRows(card));
    return tableMarkup(additionalRows(card));
  }

  function priceSummary(card) {
    const row = card?.catalogRow || {};
    return [
      ["Preço de tabela", card.total],
      ["Preço mínimo permitido", valueFromRow(row, ["minimum_price", "preco_minimo"])],
      ["Preço máximo permitido", valueFromRow(row, ["maximum_price", "preco_maximo"])],
      ["Preço do último pedido", valueFromRow(row, ["last_order_price", "preco_ultimo_pedido"])],
    ];
  }

  function render(card) {
    if (!detailNode || !card) return;
    const attributes = cardAttributes(card);
    const productPrice = parseMoney(card.total);
    const unitPrice = parseMoney(card.unit);
    const tags = cardTags(card);
    const hasDiscount = Boolean(card.discount) || tags.some((tag) => /desconto|promoção|discount|promo/i.test(tag));
    detailNode.innerHTML = `
      <header class="v8-pdp-header">
        <div class="v8-pdp-header-row">
          <button class="v8-pdp-back" type="button" data-detail-action="close" aria-label="Voltar para o catálogo">
            <img src="${asset("back arrow.svg")}" width="24" height="24" alt="" aria-hidden="true" />
          </button>
          <h2>Detalhes do produto</h2>
          <button class="v8-pdp-truck" type="button" data-detail-action="cart" aria-label="Abrir carrinho com ${state.quantity} ${state.quantity === 1 ? "item" : "itens"}">
            <img src="${asset("truck.svg")}" width="20" height="20" alt="" aria-hidden="true" />
            <span>${state.quantity}</span>
          </button>
        </div>
      </header>
      <main class="v8-pdp-content">
        <div class="v8-pdp-product-image">${imageMarkup(card)}</div>
        <section class="v8-pdp-product-summary" aria-labelledby="v8-pdp-product-name">
          <h3 id="v8-pdp-product-name">${esc(card.name)}</h3>
          <p class="v8-pdp-codes">SKU ${esc(card.sku)} · EAN ${esc(card.ean)}</p>
          <p class="v8-pdp-logistics">${esc(card.containerDescription || "Não disponível")} · <strong>${esc(card.seller || "Não disponível")}</strong></p>
          ${tagsMarkup(card)}
          ${variantsMarkup(card)}
          ${attributes.length ? `<div class="v8-pdp-attributes">${attributes.map(({ label, value }) => `<span><strong>${esc(label)}</strong>${esc(value)}</span>`).join("")}</div>` : ""}
          <div class="v8-pdp-purchase-meta"><span>Última compra: <strong>${esc(card.last || "Não disponível")}</strong></span><span>Estoque: <strong>${esc(card.stock || "Não disponível")}</strong></span></div>
        </section>
        <div class="v8-pdp-price-grid">
          <label>Preço do produto<input value="${esc(card.total || "Não disponível")}" aria-label="Preço do produto" readonly /></label>
          <label>Preço por unidade<input value="${esc(card.unit || "Não disponível")}" aria-label="Preço por unidade" readonly /></label>
        </div>
        <fieldset class="v8-pdp-discount">
          <legend>Percentual</legend>
          <div class="v8-pdp-discount-toggle">
            <button type="button" class="${state.pricingMode === "discount" ? "is-active" : ""}" data-detail-action="pricing-mode" data-mode="discount" aria-pressed="${state.pricingMode === "discount"}">Desconto</button>
            <button type="button" class="${state.pricingMode === "increase" ? "is-active" : ""}" data-detail-action="pricing-mode" data-mode="increase" aria-pressed="${state.pricingMode === "increase"}">Acréscimo</button>
          </div>
          <input value="${state.pricingMode === "increase" ? "+" : "-"} 0%" aria-label="Percentual de preço" readonly />
        </fieldset>
        <div class="v8-pdp-price-card">
          <dl class="v8-pdp-price-summary">${priceSummary(card).map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value || "Não disponível")}</dd></div>`).join("")}</dl>
          ${hasDiscount ? `<div class="v8-pdp-flex-pricing"><strong>Preço flexível</strong><span>Desconto comercial disponível</span></div>` : ""}
        </div>
        <div class="v8-pdp-accordions">
          ${accordionMarkup("bonus-products", "Produtos de bonificação", "PDP-bonus-products.svg", accordionContent(card, "bonus-products"), "is-bonus-products")}
          ${accordionMarkup("tasks", "Tarefas", "PDP-tasks.svg", accordionContent(card, "tasks"), "is-tasks")}
          ${accordionMarkup("purchase-drivers", "Motivos de compra", "PDP-purchase-drivers.svg", accordionContent(card, "purchase-drivers"), "is-purchase-drivers")}
          ${accordionMarkup("product-description", "Descrição do produto", "PDP-product-description.svg", accordionContent(card, "product-description"))}
          ${accordionMarkup("product-details", "Detalhes do produto", "PDP-product-details.svg", accordionContent(card, "product-details"))}
          ${accordionMarkup("additional-information", "Informações adicionais", "PDP-additional-information.svg", accordionContent(card, "additional-information"))}
        </div>
      </main>
      <footer class="v8-pdp-footer">
        <div class="v8-pdp-discount-banner" aria-live="polite"><img src="${asset("Available-Discount.svg")}" width="16" height="16" alt="" aria-hidden="true" /><span>Desconto disponível:</span><strong>${hasDiscount ? "Disponível" : "Não disponível"}</strong></div>
        <div class="v8-pdp-footer-row">
          <div class="v8-pdp-footer-price">
            <span>Subtotal do produto</span>
            <strong>${money(productPrice * state.quantity, card.total)}</strong>
            <small>${money(unitPrice, card.unit)}/unidade</small>
            <small class="v8-pdp-footer-tax">Informações de impostos não disponíveis</small>
          </div>
          <div class="v8-pdp-quantity">
            <button type="button" data-detail-action="decrement-quantity" aria-label="${state.quantity <= 1 ? "Remover produto" : "Diminuir quantidade"}">−</button>
            <strong>${state.quantity}</strong>
            <button type="button" data-detail-action="increment-quantity" aria-label="Aumentar quantidade"${state.quantity >= 999 ? " disabled" : ""}>+</button>
          </div>
        </div>
        <button class="v8-pdp-cta" type="button" data-detail-action="cart">Abrir carrinho</button>
      </footer>
    `;
  }

  function syncCartIndicator() {
    const cart = document.querySelector(".force-top-nav__cart");
    const badge = cart?.querySelector(".force-top-nav__badge");
    const totalQuantity = [...cartQuantities.values()].reduce((total, quantity) => total + quantity, 0);
    const itemLabel = totalQuantity === 1 ? "item" : "itens";
    cart?.setAttribute("aria-label", `Abrir carrinho com ${totalQuantity} ${itemLabel}`);
    if (badge) badge.textContent = String(totalQuantity);
  }

  function syncListQuantity() {
    if (!activeCard) return;
    rememberCardQuantity(activeCard, state.quantity);
    setCardNodeQuantity(activeCardNode, state.quantity);
    syncCartIndicator();
  }

  function syncCardNodeQuantity(cardNode) {
    const card = cardNode?.__variantCard;
    const quantifier = cardNode?.querySelector(".quantifier");
    const quantity = typeof quantifier?.__getQuantity === "function"
      ? quantifier.__getQuantity()
      : Number(cardNode?.querySelector(".quantifier__value")?.textContent || 0);
    const key = cardNode?.dataset.cartKey || cardKey(card);
    if (!key) return quantity;
    if (card) {
      rememberCardQuantity(card, quantity);
    } else {
      cartQuantities.set(key, Math.max(0, Number(quantity) || 0));
    }
    syncCartIndicator();
    return quantity;
  }

  function renderAndSync() {
    const previousContent = detailNode?.querySelector(".v8-pdp-content");
    const previousScrollTop = previousContent?.scrollTop || 0;
    const previousScrollLeft = previousContent?.scrollLeft || 0;
    const previousFocus = document.activeElement?.closest?.("[data-detail-action]");
    const focusState = previousFocus
      ? {
          action: previousFocus.dataset.detailAction,
          section: previousFocus.dataset.section,
          mode: previousFocus.dataset.mode,
          variantIndex: previousFocus.dataset.variantIndex,
        }
      : null;
    syncListQuantity();
    render(activeCard);
    const nextContent = detailNode?.querySelector(".v8-pdp-content");
    const nextFocus = focusState
      ? [...detailNode.querySelectorAll("[data-detail-action]")].find((candidate) =>
          candidate.dataset.detailAction === focusState.action &&
          candidate.dataset.section === focusState.section &&
          candidate.dataset.mode === focusState.mode &&
          candidate.dataset.variantIndex === focusState.variantIndex,
        )
      : null;
    nextFocus?.focus({ preventScroll: true });
    if (nextContent) {
      nextContent.scrollTop = previousScrollTop;
      nextContent.scrollLeft = previousScrollLeft;
      window.requestAnimationFrame(() => {
        if (!nextContent.isConnected) return;
        nextContent.scrollTop = previousScrollTop;
        nextContent.scrollLeft = previousScrollLeft;
      });
    }
  }

  function handleDetailClick(event) {
    const target = event.target.closest("[data-detail-action]");
    if (!target || !detailNode?.contains(target)) return;
    const action = target.dataset.detailAction;
    const client = { clientX: event.clientX, clientY: event.clientY };
    if (action === "close") {
      close();
      return;
    }
    if (action === "cart") {
      openCart(client);
      return;
    }
    if (action === "increment-quantity" && state.quantity < 999) {
      state.quantity += 1;
      studyEvent("quantity_increment", "quantity_picker", client);
      renderAndSync();
      return;
    }
    if (action === "decrement-quantity" && state.quantity > 0) {
      state.quantity -= 1;
      studyEvent("quantity_decrement", "quantity_picker", client);
      renderAndSync();
      return;
    }
    if (action === "increment-bonus") {
      state.bonusQuantity = Math.min(999, state.bonusQuantity + 1);
      renderAndSync();
      return;
    }
    if (action === "decrement-bonus") {
      state.bonusQuantity = Math.max(0, state.bonusQuantity - 1);
      renderAndSync();
      return;
    }
    if (action === "toggle-accordion") {
      state.accordion = state.accordion === target.dataset.section ? null : target.dataset.section;
      renderAndSync();
      return;
    }
    if (action === "toggle-purchase-driver") {
      state.purchaseDriverOpen = !state.purchaseDriverOpen;
      renderAndSync();
      return;
    }
    if (action === "pricing-mode") {
      state.pricingMode = target.dataset.mode === "increase" ? "increase" : "discount";
      renderAndSync();
      return;
    }
    if (action === "select-variant") {
      activeCard.selectedVariant = Number(target.dataset.variantIndex || 0);
      renderAndSync();
    }
  }

  function handleDetailKeydown(event) {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key !== "Tab" || !detailNode) return;
    const focusable = [...detailNode.querySelectorAll("button, input:not([disabled])")].filter(
      (element) => !element.closest("[hidden]"),
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function ensureDetailNode() {
    if (detailNode) return detailNode;
    const phone = document.querySelector(".phone--force-catalog");
    if (!phone) return null;
    detailNode = document.createElement("section");
    detailNode.className = "variant-product-detail v8-pdp";
    detailNode.hidden = true;
    detailNode.setAttribute("role", "dialog");
    detailNode.setAttribute("aria-modal", "true");
    detailNode.setAttribute("aria-labelledby", "v8-pdp-product-name");
    detailNode.addEventListener("click", handleDetailClick);
    detailNode.addEventListener("keydown", handleDetailKeydown);
    phone.append(detailNode);
    return detailNode;
  }

  function open(card, cardNode) {
    if (!card) return;
    activeCard = card;
    activeCardNode = cardNode;
    lastFocusedNode = document.activeElement;
    const key = cardKey(card);
    const savedQuantity = cartQuantities.has(key) ? cartQuantities.get(key) : card.qty;
    state = {
      quantity: Math.max(0, Number(savedQuantity || 0)),
      bonusQuantity: 0,
      accordion: null,
      purchaseDriverOpen: false,
      pricingMode: "discount",
    };
    rememberCardQuantity(card, state.quantity);
    syncCartIndicator();
    ensureDetailNode();
    render(activeCard);
    if (!detailNode) return;
    detailNode.hidden = false;
    const scroll = document.querySelector(".phone__scroll");
    if (scroll) scroll.inert = true;
    detailNode.querySelector(".v8-pdp-back")?.focus();
  }

  function close() {
    if (!detailNode) return;
    detailNode.hidden = true;
    const scroll = document.querySelector(".phone__scroll");
    if (scroll) scroll.inert = false;
    syncListQuantity();
    lastFocusedNode?.focus?.();
    lastFocusedNode = null;
    activeCard = null;
    activeCardNode = null;
  }

  function attachCards(info) {
    const nodes = info?.listMount?.querySelectorAll?.(".product-card") || [];
    nodes.forEach((node, index) => {
      const card = info.cards?.[index];
      if (!card) return;
      node.__variantCard = card;
      const key = rememberCardNode(node, card);
      if (cartQuantities.has(key)) {
        card.qty = cartQuantities.get(key);
        setCardNodeQuantity(node, card.qty);
      }
      node.setAttribute("role", "group");
      node.setAttribute("aria-label", `Abrir detalhes de ${card.name || "produto"}`);
      if (node.__variantDetailBound) return;
      node.__variantDetailBound = true;
      node.querySelectorAll(".quantifier__btn").forEach((button) => {
        button.addEventListener("click", (event) => {
          const client = { clientX: event.clientX, clientY: event.clientY };
          window.queueMicrotask(() => {
            const quantity = syncCardNodeQuantity(node);
            studyEvent(
              button.matches('[data-action="plus"]') ? "quantity_increment" : "quantity_decrement",
              "quantity_picker",
              { ...client, quantity, surface: "plp" },
            );
          });
        });
      });
      const detailTrigger = document.createElement("button");
      detailTrigger.type = "button";
      detailTrigger.className = "product-card__detail-trigger";
      detailTrigger.textContent = `Abrir detalhes de ${card.name || "produto"}`;
      detailTrigger.setAttribute("aria-label", `Abrir detalhes de ${card.name || "produto"}`);
      detailTrigger.addEventListener("click", (event) => {
        event.stopPropagation();
        studyEvent("card_open", "product_card", {
          clientX: event.clientX,
          clientY: event.clientY,
          sku: node.__variantCard?.catalogRow?.codigo_produto || node.__variantCard?.sku,
        });
        open(node.__variantCard, node);
      });
      node.prepend(detailTrigger);
    });
  }

  function install() {
    if (typeof ProductCardPreview === "undefined" || install.done) return;
    install.done = true;
    if (studyEnabled) {
      window.addEventListener("message", (event) => {
        if (event.source !== window.parent) return;
        if (event.data?.type === "variant-study-task-accepted") resetCart();
      });
    }
    const originalInit = ProductCardPreview.initCatalogList;
    ProductCardPreview.initCatalogList = (config) => {
      const originalAfterRender = config.onAfterRender;
      return originalInit({
        ...config,
        onAfterRender(info) {
          originalAfterRender?.(info);
          attachCards(info);
        },
      });
    };
    const mount = document.getElementById("phone-scroll-main");
    mount?.addEventListener("click", (event) => {
      const quantifierButton = event.target.closest(".quantifier__btn");
      if (quantifierButton) {
        return;
      }
      const cardNode = event.target.closest(".product-card");
      if (!cardNode || event.target.closest("button, input, a, [data-action], .variant-pill")) return;
      studyEvent("card_open", "product_card", {
        clientX: event.clientX,
        clientY: event.clientY,
        sku: cardNode.__variantCard?.catalogRow?.codigo_produto || cardNode.__variantCard?.sku,
      });
      open(cardNode.__variantCard, cardNode);
    });
    mount?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const cardNode = event.target.closest(".product-card");
      if (!cardNode || event.target.closest("button, input, a, [data-action], .variant-pill")) return;
      if (cardNode.__variantDetailBound) return;
      event.preventDefault();
      studyEvent("card_open", "product_card", {
        sku: cardNode.__variantCard?.catalogRow?.codigo_produto || cardNode.__variantCard?.sku,
      });
      open(cardNode.__variantCard, cardNode);
    });
    const phone = document.querySelector(".phone--force-catalog");
    const cart = phone?.querySelector(".force-top-nav__cart");
    const categoryDimmer = phone?.querySelector(".category-tray__dimmer");
    const categoryTray = phone?.querySelector("#category-tray");
    let categoryTrigger = null;
    if (cart) {
      const initialCount = Number(cart.querySelector(".force-top-nav__badge")?.textContent?.trim() || 0);
      cart.setAttribute("aria-label", `Abrir carrinho com ${initialCount} ${initialCount === 1 ? "item" : "itens"}`);
      cart.removeAttribute("aria-hidden");
      syncCartIndicator();
    }
    phone?.addEventListener("pointerdown", (event) => {
      const target = event.target.closest("[data-action], .product-card, .force-search, .force-top-nav__cart");
      studyEvent(
        "pointer",
        target?.className || event.target.tagName?.toLowerCase() || "screen",
        { clientX: event.clientX, clientY: event.clientY },
      );
    });
    phone?.addEventListener("click", (event) => {
      if (event.target.closest(".force-top-nav__cart")) {
        openCart({ clientX: event.clientX, clientY: event.clientY, surface: "plp" });
      }
      if (event.target.closest(".plp-category-chip--more")) {
        categoryTrigger = event.target.closest(".plp-category-chip--more");
        window.setTimeout(() => {
          if (!categoryTray?.hidden) categoryTray.querySelector(".category-tray__close")?.focus();
        }, 0);
      }
      if (event.target.closest(".category-tray__close, .category-tray__dimmer")) {
        window.setTimeout(() => categoryTrigger?.focus(), 0);
      }
    });
    cart?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      cart.click();
    });
    if (categoryDimmer) {
      categoryDimmer.setAttribute("aria-label", "Close categories");
    }
    categoryTray?.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = [...categoryTray.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])")];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && categoryTray && !categoryTray.hidden) {
        window.setTimeout(() => categoryTrigger?.focus(), 0);
      }
    });
  }

  return { install, open, close };
})();
