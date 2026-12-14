/**
 * SKU vs EAN/GTIN-13 for static preview CSV rows (no dedicated sku column on most exports).
 */
const ProductCardIdentifiers = (() => {
  const SKU_MIN_VISIBLE = 10;

  function digitsOnly(value) {
    return String(value ?? "").replace(/\D/g, "");
  }

  function isGtin13(value) {
    return digitsOnly(value).length === 13;
  }

  /** crossOrigin=anonymous only when the host sends CORS (e.g. Vila S3). Donizete CDN does not. */
  function applyProductImageFetchPolicy(img, url) {
    img.referrerPolicy = "no-referrer";
    try {
      const host = new URL(url).hostname.toLowerCase();
      const corsOk =
        host.endsWith(".amazonaws.com") ||
        host.endsWith(".cloudfront.net") ||
        host === "media.compra-agora.com";
      if (corsOk) img.crossOrigin = "anonymous";
    } catch {
      // relative or invalid URL
    }
  }

  function formatSkuDisplay(fullSku) {
    const sku = String(fullSku ?? "").replace(/^\.\.\./, "").trim();
    if (!sku || sku === "—") return "—";
    if (sku.length > SKU_MIN_VISIBLE) {
      return `...${sku.slice(-SKU_MIN_VISIBLE)}`;
    }
    return sku;
  }

  function vendorCodeFromName(nome) {
    const text = String(nome ?? "");
    const patterns = [
      /C[oó]d\.?:\s*(\d+)/i,
      /\bCod\.?:\s*(\d+)/i,
      /\bCódigo:\s*(\d+)/i,
    ];
    for (const re of patterns) {
      const m = text.match(re);
      if (m?.[1]) return m[1];
    }
    return "";
  }

  function gtin13FromImageUrl(url) {
    if (!url) return "";
    const big = String(url).match(/\/big\/(\d{13})_/i);
    if (big?.[1]) return big[1];
    const tail = String(url).match(/\/(\d{13})_\d+\.(?:jpe?g|png|webp)/i);
    if (tail?.[1]) return tail[1];
    return "";
  }

  function deriveSkuFull(row) {
    const skuCol = String(row.sku ?? "")
      .replace(/\s/g, "")
      .trim();
    if (skuCol && !isGtin13(skuCol)) return skuCol;

    const fromName = vendorCodeFromName(row.nome);
    if (fromName) return fromName;

    const url = row.imagem_url || "";

    const okajima = url.match(/\/(\d+)\.JPG/i);
    if (okajima?.[1] && !isGtin13(okajima[1])) return okajima[1];

    const nestle = url.match(/_file-(\d+)/i);
    if (nestle?.[1] && !isGtin13(nestle[1])) return nestle[1];

    const big = url.match(/\/big\/(\d+)_/i);
    if (big?.[1] && !isGtin13(big[1])) return big[1];

    const shortImg = url.match(/\/(\d{1,12})_\d+\./i);
    if (shortImg?.[1] && !isGtin13(shortImg[1])) return shortImg[1];

    const pathId = url.match(/\/(\d{6,12})[_.]/);
    if (pathId?.[1] && !isGtin13(pathId[1])) return pathId[1];

    const eanRaw = String(row.ean ?? "")
      .trim()
      .replace(/_.*$/i, "");
    if (eanRaw && !isGtin13(eanRaw)) return eanRaw;

    return "";
  }

  function deriveEanDisplay(row) {
    const raw = String(row.ean ?? "")
      .trim()
      .replace(/_.*$/i, "");
    if (isGtin13(raw)) return digitsOnly(raw);
    const fromImg = gtin13FromImageUrl(row.imagem_url);
    return fromImg || "—";
  }

  /** Assign values to labels; never put GTIN-13 on SKU. */
  function resolveForCard(row) {
    const gtin = isGtin13(row.ean) ? digitsOnly(row.ean) : gtin13FromImageUrl(row.imagem_url);
    let skuFull = deriveSkuFull(row);
    if (gtin && (isGtin13(skuFull) || digitsOnly(skuFull) === gtin)) {
      skuFull = vendorCodeFromName(row.nome) || "";
      if (digitsOnly(skuFull) === gtin) skuFull = "";
    }
    return {
      sku: formatSkuDisplay(skuFull),
      ean: gtin || "—",
    };
  }

  /** Brazil catalog UI often shows GTIN-13 as 10 digits + dot + last 3 (e.g. 7895265041.942). */
  function formatGtin13ForDisplay(gtin13, locale = "en") {
    const d = digitsOnly(gtin13);
    if (d.length !== 13) return String(gtin13 ?? "—");
    if (String(locale).toLowerCase().startsWith("pt")) {
      return `${d.slice(0, 10)}.${d.slice(10)}`;
    }
    return d;
  }

  function formatCodesLine(ean, sku, locale = "en", visibility = null) {
    const showEan = visibility?.showEan !== false;
    const showSku = visibility?.showSku !== false;
    const eanText = formatGtin13ForDisplay(ean, locale);
    const skuText = sku || "—";
    const eanPart = `EAN <strong>${eanText}</strong>`;
    const skuPart = `SKU <strong>${skuText}</strong>`;
    if (showEan && showSku) return `${eanPart} · ${skuPart}`;
    if (showEan) return eanPart;
    if (showSku) return skuPart;
    return "";
  }

  return {
    digitsOnly,
    isGtin13,
    formatSkuDisplay,
    formatGtin13ForDisplay,
    formatCodesLine,
    deriveSkuFull,
    deriveEanDisplay,
    resolveForCard,
    applyProductImageFetchPolicy,
  };
})();
