(() => {
  const config = window.VARIANT_STUDY_CONFIG;
  const params = new URLSearchParams(location.search);
  const partnerId = params.get("partner") || "donizete";
  const partner = config.partners[partnerId] || config.partners.donizete;
  const versions = config.variants || ["v1", "v2", "v3", "v4"];
  const sessionId =
    globalThis.crypto?.randomUUID?.() ||
    `study-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const participantId = params.get("participant") || sessionId;

  const intro = document.getElementById("study-intro");
  const run = document.getElementById("study-run");
  const complete = document.getElementById("study-complete");
  const task = document.getElementById("study-task");
  const startButton = document.getElementById("start-order");
  const frame = document.getElementById("prototype-frame");
  const progress = document.getElementById("study-progress");
  const partnerLabel = document.getElementById("partner-label");
  const feedback = document.getElementById("study-feedback");
  const stepTask = document.getElementById("study-step-task");
  const summary = document.getElementById("study-summary");
  const postStudyForm = document.getElementById("post-study-form");
  const postStudyError = document.getElementById("post-study-error");
  const completeCopy = document.getElementById("study-complete-copy");

  const state = {
    sessionId,
    participantId,
    partner: partnerId,
    catalogProducts: [],
    stepProducts: [],
    startedAt: null,
    order: [],
    stepIndex: -1,
    stepStartedAt: null,
    events: [],
    steps: [],
    finishing: false,
  };
  let pendingResult = null;

  function shuffle(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let value = "";
    let quoted = false;

    for (let index = 0; index < text.length; index += 1) {
      const character = text[index];
      if (quoted) {
        if (character === '"' && text[index + 1] === '"') {
          value += '"';
          index += 1;
        } else if (character === '"') {
          quoted = false;
        } else {
          value += character;
        }
      } else if (character === '"') {
        quoted = true;
      } else if (character === ",") {
        row.push(value);
        value = "";
      } else if (character === "\n") {
        row.push(value);
        rows.push(row);
        row = [];
        value = "";
      } else if (character !== "\r") {
        value += character;
      }
    }

    if (row.length || value) {
      row.push(value);
      rows.push(row);
    }

    const headers = (rows.shift() || []).map((header, index) =>
      index === 0 ? header.replace(/^\uFEFF/, "") : header,
    );
    return rows
      .filter((values) => values.some((entry) => String(entry).trim()))
      .map((values) =>
        Object.fromEntries(headers.map((header, index) => [header, values[index] || ""])),
      );
  }

  async function loadCatalogProducts() {
    if (Array.isArray(partner.products) && partner.products.length >= 3) {
      return partner.products;
    }
    if (!partner.catalogPath) return [];

    const response = await fetch(partner.catalogPath);
    if (!response.ok) throw new Error(`Catalog request failed with ${response.status}`);
    const rows = parseCsv(await response.text());
    const seenSkus = new Set();
    const candidates = rows.filter((row) => {
      const sku = String(row.codigo_produto || "").trim();
      const name = String(row.nome || "").trim();
      const ean = String(row.ean || "").trim();
      if (!sku || !name || !ean || seenSkus.has(sku)) return false;
      seenSkus.add(sku);
      return true;
    });
    return candidates.map((row) => ({
      name: row.nome.trim(),
      sku: row.codigo_produto.trim(),
      ean: row.ean.trim(),
    }));
  }

  function createTaskProducts(catalogProducts) {
    const selected = shuffle(catalogProducts).slice(0, 3);
    if (selected.length !== 3) throw new Error("The catalog does not contain 3 valid products");
    const quantities = shuffle([3, 3, 4]);
    return selected.map((product, index) => ({
      ...product,
      quantity: quantities[index],
    }));
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character]));
  }

  function renderTask() {
    task.replaceChildren();
    partnerLabel.textContent = partner.label;
    if (state.catalogProducts.length < 3) {
      task.hidden = true;
      const empty = document.createElement("p");
      empty.className = "study-copy study-copy--muted";
      empty.textContent = "A tarefa ainda não foi configurada.";
      task.append(empty);
      startButton.disabled = true;
      startButton.setAttribute("aria-disabled", "true");
      return;
    }
    task.hidden = false;
    task.innerHTML = `
      <strong class="study-task__title">Produtos sorteados para cada tarefa</strong>
      <span class="study-task__meta">A cada etapa, você receberá 3 produtos e quantidades diferentes.</span>
    `;
    startButton.disabled = false;
    startButton.removeAttribute("aria-disabled");
  }

  function renderStepTask() {
    const products = state.stepProducts[state.stepIndex] || [];
    stepTask.replaceChildren();
    stepTask.hidden = products.length === 0;
    if (!products.length) return;
    const title = document.createElement("strong");
    title.className = "study-task__title";
    title.textContent = "Produtos da tarefa";
    stepTask.append(title);
    products.forEach((product) => {
      const row = document.createElement("div");
      row.className = "study-task__row";
      row.innerHTML = `
        <strong class="study-task__name">${escapeHtml(product.name)}</strong>
        <span class="study-task__meta">${product.quantity} caixas</span>
      `;
      stepTask.append(row);
    });
  }

  function moduleUrl(version) {
    const query = new URLSearchParams({
      partner: partnerId,
      cardLayout: "compact",
      study: "1",
      heatmap: config.collectHeatmap === true ? "1" : "0",
      studySession: state.sessionId,
      studyStep: String(state.stepIndex + 1),
    });
    return `../${partnerId}-${version}/index.html?${query.toString()}`;
  }

  function startStep() {
    state.stepStartedAt = Date.now();
    state.events = [];
    const version = state.order[state.stepIndex];
    progress.textContent = `Versão ${state.stepIndex + 1} de ${state.order.length}`;
    renderStepTask();
    frame.src = moduleUrl(version);
  }

  function recordEvent(event) {
    const receivedAt = Date.now();
    state.events.push({
      ...event,
      step: state.stepIndex + 1,
      elapsedMs: state.stepStartedAt ? receivedAt - state.stepStartedAt : null,
      receivedAt,
    });
  }

  function setFeedback(message = "") {
    feedback.textContent = message;
    feedback.hidden = !message;
  }

  function assessCart(cartItems) {
    const expectedProducts = state.stepProducts[state.stepIndex] || [];
    const expected = new Map(expectedProducts.map((product) => [String(product.sku), product.quantity]));
    const actual = Array.isArray(cartItems)
      ? cartItems.filter((item) => Number(item?.quantity) > 0)
      : [];
    const totalQuantity = actual.reduce((total, item) => total + Number(item.quantity || 0), 0);
    const valid =
      actual.length === expected.size &&
      actual.every((item) => {
        const minimumQuantity = expected.get(String(item.sku));
        return minimumQuantity != null && Number(item.quantity) >= Number(minimumQuantity);
      });
    return {
      valid,
      status: valid ? "passed" : "failed",
      expectedSkus: [...expected.keys()],
      expectedQuantities: Object.fromEntries(expected),
      actualSkus: actual.map((item) => String(item.sku)),
      actualQuantities: Object.fromEntries(
        actual.map((item) => [String(item.sku), Number(item.quantity || 0)]),
      ),
      totalQuantity,
    };
  }

  function finishStep(assessment) {
    if (state.finishing || state.stepIndex < 0) return;
    state.finishing = true;
    const endedAt = Date.now();
    const version = state.order[state.stepIndex];
    state.steps.push({
      step: state.stepIndex + 1,
      version,
      taskProducts: state.stepProducts[state.stepIndex],
      startedAt: state.stepStartedAt,
      endedAt,
      durationMs: endedAt - state.stepStartedAt,
      status: assessment.status,
      taskAssessment: assessment,
      events: state.events,
    });
    window.setTimeout(() => {
      state.finishing = false;
      if (state.stepIndex >= state.order.length - 1) {
        finishStudy(endedAt);
        return;
      }
      state.stepIndex += 1;
      startStep();
    }, 350);
  }

  function buildResult(endedAt) {
    return {
      schemaVersion: 2,
      sessionId: state.sessionId,
      participantId: state.participantId,
      partner: state.partner,
      taskProductsByStep: state.stepProducts,
      taskSkusByStep: state.stepProducts.map((products) => products.map((product) => product.sku)),
      randomizedOrder: state.order,
      startedAt: state.startedAt,
      endedAt,
      totalDurationMs: endedAt - state.startedAt,
      heatmapRecorded: config.collectHeatmap === true,
      taskStatusByStep: state.steps.map((step) => ({
        step: step.step,
        version: step.version,
        status: step.status,
      })),
      steps: state.steps,
    };
  }

  function saveLocally(result) {
    try {
      const key = "bees-force-variant-study-results";
      const previous = JSON.parse(localStorage.getItem(key) || "[]");
      previous.push(result);
      localStorage.setItem(key, JSON.stringify(previous.slice(-25)));
    } catch {
      /* Local persistence is a fallback when browser storage is unavailable. */
    }
  }

  function sendResult(result) {
    const endpoint = String(config.endpoint || "").trim();
    if (!endpoint) {
      saveLocally(result);
      return;
    }
    fetch(endpoint, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(result),
    }).catch(() => saveLocally(result));
  }

  function renderSummary() {
    if (!summary) return;
    summary.replaceChildren();
    const list = document.createElement("ul");
    list.className = "study-summary__list";
    state.steps.forEach((step) => {
      const item = document.createElement("li");
      item.className = `study-summary__item study-summary__item--${step.status}`;
      const version = String(step.version || "").replace(/^v/i, "V");
      item.innerHTML = `
        <span>Teste ${escapeHtml(version)}</span>
        <strong>${step.status === "passed" ? "Passou" : "Não passou"}</strong>
      `;
      list.append(item);
    });
    summary.append(list);
  }

  function finishStudy(endedAt) {
    pendingResult = buildResult(endedAt);
    renderSummary();
    run.hidden = true;
    complete.hidden = false;
  }

  postStudyForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const helpfulInfo = [...postStudyForm.querySelectorAll('input[name="helpfulInfo"]:checked')]
      .map((input) => input.value);
    if (!helpfulInfo.length) {
      postStudyError.textContent = "Selecione pelo menos uma informação.";
      postStudyError.hidden = false;
      postStudyForm.querySelector('input[name="helpfulInfo"]')?.focus();
      return;
    }
    const comment = postStudyForm.querySelector("#post-study-comment")?.value.trim() || "";
    sendResult({
      ...pendingResult,
      postStudyFeedback: {
        helpfulInfo,
        comment,
        submittedAt: new Date().toISOString(),
      },
    });
    postStudyForm.hidden = true;
    postStudyError.hidden = true;
    if (completeCopy) completeCopy.textContent = "Suas respostas foram registradas para esta sessão.";
  });

  startButton.addEventListener("click", () => {
    setFeedback();
    state.startedAt = Date.now();
    state.order = shuffle(versions);
    state.stepProducts = state.order.map(() => createTaskProducts(state.catalogProducts));
    state.stepIndex = 0;
    intro.hidden = true;
    run.hidden = false;
    startStep();
  });

  window.addEventListener("message", (event) => {
    if (event.source !== frame.contentWindow) return;
    if (!event.data || event.data.type !== "variant-study-event") return;
    if (event.data.action === "cart_tap") {
      const assessment = assessCart(event.data.cartItems);
      recordEvent({
        ...event.data,
        taskValidation: assessment,
        taskAssessment: assessment,
      });
      frame.contentWindow?.postMessage({ type: "variant-study-task-accepted" }, "*");
      setFeedback();
      finishStep(assessment);
      return;
    }
    recordEvent(event.data);
  });

  (async () => {
    try {
      state.catalogProducts = await loadCatalogProducts();
      renderTask();
    } catch {
      state.catalogProducts = [];
      renderTask();
      task.hidden = false;
      task.replaceChildren(
        Object.assign(document.createElement("p"), {
          className: "study-copy study-copy--muted",
          textContent: "Não foi possível carregar os produtos da tarefa. Recarregue a página para tentar novamente.",
        }),
      );
    }
  })();
})();
