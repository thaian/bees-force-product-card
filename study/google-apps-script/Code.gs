/**
 * BEES Force study collector.
 *
 * Deploy this file as a Google Apps Script web app and set the deployed
 * /exec URL in study-config.js.
 */
const SPREADSHEET_ID = "PASTE_GOOGLE_SHEET_ID_HERE";

const SHEETS = {
  sessions: [
    "receivedAt",
    "sessionId",
    "participantId",
    "partner",
    "startedAt",
    "endedAt",
    "totalDurationMs",
    "randomizedOrder",
    "taskSkusByStep",
    "payload",
  ],
  steps: [
    "receivedAt",
    "sessionId",
    "step",
    "version",
    "startedAt",
    "endedAt",
    "durationMs",
    "taskProducts",
    "eventCount",
    "status",
    "expectedSkus",
    "actualSkus",
    "totalQuantity",
  ],
  events: [
    "receivedAt",
    "sessionId",
    "step",
    "eventReceivedAt",
    "elapsedMs",
    "action",
    "target",
    "surface",
    "sku",
    "quantity",
    "x",
    "y",
    "taskValid",
    "actualSkus",
    "totalQuantity",
    "sentAt",
    "payload",
  ],
  feedback: [
    "receivedAt",
    "sessionId",
    "participantId",
    "partner",
    "submittedAt",
    "helpfulInfo",
    "comment",
  ],
};

function doPost(event) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const result = parseResult(event);
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const receivedAt = new Date().toISOString();

    appendSession(spreadsheet, result, receivedAt);
    appendSteps(spreadsheet, result, receivedAt);
    appendEvents(spreadsheet, result, receivedAt);
    appendFeedback(spreadsheet, result, receivedAt);

    return jsonResponse({ ok: true, sessionId: result.sessionId });
  } catch (error) {
    return jsonResponse({
      ok: false,
      error: String(error && error.message ? error.message : error),
    });
  } finally {
    lock.releaseLock();
  }
}

function parseResult(event) {
  if (!event || !event.postData || !event.postData.contents) {
    throw new Error("Missing request body");
  }
  const result = JSON.parse(event.postData.contents);
  if (!result.sessionId || !Array.isArray(result.steps)) {
    throw new Error("Invalid study result");
  }
  return result;
}

function appendSession(spreadsheet, result, receivedAt) {
  const sheet = getSheet(spreadsheet, "sessions", SHEETS.sessions);
  appendRow(sheet, [
    receivedAt,
    result.sessionId,
    result.participantId || "",
    result.partner || "",
    result.startedAt || "",
    result.endedAt || "",
    result.totalDurationMs || "",
    JSON.stringify(result.randomizedOrder || []),
    JSON.stringify(result.taskSkusByStep || []),
    JSON.stringify(result),
  ]);
}

function appendSteps(spreadsheet, result, receivedAt) {
  const sheet = getSheet(spreadsheet, "steps", SHEETS.steps);
  result.steps.forEach((step) => {
    const assessment = step.taskAssessment || {};
    appendRow(sheet, [
      receivedAt,
      result.sessionId,
      step.step || "",
      step.version || "",
      step.startedAt || "",
      step.endedAt || "",
      step.durationMs || "",
      JSON.stringify(step.taskProducts || []),
      Array.isArray(step.events) ? step.events.length : 0,
      step.status || assessment.status || "",
      JSON.stringify(assessment.expectedSkus || []),
      JSON.stringify(assessment.actualSkus || []),
      assessment.totalQuantity ?? "",
    ]);
  });
}

function appendEvents(spreadsheet, result, receivedAt) {
  const sheet = getSheet(spreadsheet, "events", SHEETS.events);
  result.steps.forEach((step) => {
    (step.events || []).forEach((event) => {
      const validation = event.taskValidation || {};
      appendRow(sheet, [
        receivedAt,
        result.sessionId,
        event.step || step.step || "",
        event.receivedAt || "",
        event.elapsedMs || "",
        event.action || "",
        event.target || "",
        event.surface || "",
        event.sku || "",
        event.quantity ?? "",
        event.x ?? "",
        event.y ?? "",
        validation.valid ?? "",
        JSON.stringify(validation.actualSkus || []),
        validation.totalQuantity ?? "",
        event.sentAt || "",
        JSON.stringify(event),
      ]);
    });
  });
}

function appendFeedback(spreadsheet, result, receivedAt) {
  const sheet = getSheet(spreadsheet, "feedback", SHEETS.feedback);
  const feedback = result.postStudyFeedback || {};
  appendRow(sheet, [
    receivedAt,
    result.sessionId,
    result.participantId || "",
    result.partner || "",
    feedback.submittedAt || "",
    JSON.stringify(feedback.helpfulInfo || []),
    feedback.comment || "",
  ]);
}

function getSheet(spreadsheet, name, headers) {
  const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < headers.length) {
    const currentColumnCount = sheet.getLastColumn();
    const missingHeaders = headers.slice(currentColumnCount);
    sheet
      .getRange(1, currentColumnCount + 1, 1, missingHeaders.length)
      .setValues([missingHeaders]);
  }
  return sheet;
}

function appendRow(sheet, values) {
  sheet.appendRow(values);
}

function jsonResponse(body) {
  return ContentService
    .createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}
