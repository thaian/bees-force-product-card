# BEES Force card study architecture

## Runtime shape

`study/index.html` is the participant shell. It owns:

- participant/session identifiers;
- the fixed task definition;
- randomized order of `v1`, `v2`, `v3`, and `v4`;
- the global timer, per-version timers, and transition between versions;
- event aggregation and the spreadsheet adapter.

Each prototype remains an independent mobile-only module:

```text
study shell
  └── iframe → variants/{partner}-v{1..4}/index.html
                    ├── shared product-card renderer
                    ├── fixed partner catalogue
                    └── study event bridge
```

The iframe boundary keeps the eight variants independent while allowing the study shell to own the session and randomization.

## Participant flow

1. The participant opens a distributor-specific study URL.
2. The shell displays the task definition.
3. Selecting `Iniciar pedido` starts the global timer and shuffles the four versions.
4. The shell loads one version at a time with the same partner and that step's
   randomized product task.
5. The module reports pointer coordinates and named actions to the shell.
6. Opening the cart reports `cart_open`; selecting `Próxima Tarefa` reports
   `cart_tap`. The shell assesses the cart, records `passed` or `failed`, and
   always loads the next version.
7. After v4, the shell asks two post-test questions: which product
   information helped the participant and whether they want to add a comment.
8. After the responses are submitted, the shell sends the completed session to
   the configured endpoint or keeps it in browser storage when no endpoint is
   configured.

## Task-definition contract

`study-config.js` intentionally contains empty `products` arrays until the catalog source is configured. Each catalog product uses:

```js
{
  sku: "partner SKU",
  ean: "EAN",
  name: "display name"
}
```

The study shell creates a new random set of 3 products and quantities for each
step. The same set is displayed in the step header and used to assess that
step's cart submission. Completed results use schema version 3 and store each
step's `passed` or `failed` status, expected products, actual products, and
quantities under `steps`.
Post-test responses are stored under `postStudyFeedback`.

## Event contract

Every event sent from a module has:

- `type: "variant-study-event"`
- `action`: `pointer`, `card_open`, `quantity_increment`, `quantity_decrement`, `cart_open`, or `cart_tap`
- `target`
- normalized `x` and `y` coordinates within the phone frame when available
- `sku` when the action is associated with a product
- `sentAt`

The shell adds `step`, `elapsedMs`, and `receivedAt`. The completed result includes the randomized order, task SKUs, per-step duration, and the complete event stream needed to generate heat maps and action timing.

Heat-map coordinates are opt-in. Set `collectHeatmap: true` in
`study-config.js` to send normalized `x` and `y` values; the current study
keeps those fields empty while continuing to collect actions and timing.

## Google Sheets adapter

The ready-to-deploy collector is in `study/google-apps-script/Code.gs`. Set `endpoint` in `study-config.js` to its deployed Google Apps Script web-app URL. The browser sends one completed session per request after the post-test responses are submitted; the collector writes session, step, event, and feedback rows to Google Sheets. The event rows include normalized coordinates and elapsed times for heatmap and timing analysis. Failed sends fall back to browser storage.

No participant data is sent until the endpoint is configured and the task definition is filled.
