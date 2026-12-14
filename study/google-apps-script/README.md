# Cloud results collector

This Google Apps Script receives one completed study session and writes it to
three Google Sheets tabs:

- `sessions`: one row per completed participant session.
- `steps`: one row per prototype version, including `passed` or `failed`,
  expected SKUs, actual SKUs, and total quantity.
- `events`: one row per interaction, including normalized `x` and `y`
  coordinates for heatmap generation and elapsed time for timing analysis.
- `feedback`: one row per completed session with the selected helpful
  information and the participant's open comment.

## Setup

1. Create a Google Sheet owned by the research team.
2. Open **Extensions → Apps Script**.
3. Paste `Code.gs` into the project.
4. Replace `PASTE_GOOGLE_SHEET_ID_HERE` with the Sheet ID.
5. Deploy as a web app:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy the deployed `/exec` URL into `study-config.js`:

```js
endpoint: "https://script.google.com/macros/s/DEPLOYMENT_ID/exec",
```

The prototype sends only after a participant completes all 4 tasks and submits
the two post-test questions. The sheet does not receive partial sessions. A
participant can advance after every cart submission; the study records whether
that step passed or failed instead of blocking the participant.
