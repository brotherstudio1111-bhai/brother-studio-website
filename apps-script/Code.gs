const CONFIG = {
  FOLDER_ID: "1wVWoLjwdSFodoyXtvwHHZKpzgWiakFVm",
  ALLOWED_OWNERS: [
    "vishalparma.9696@gmail.com",
    "brotherstudio11.11@gmail.com"
  ],
  MAX_FILE_BYTES: 15 * 1024 * 1024
};

function doGet() {
  const email = getOwnerEmail_();
  if (!email) {
    return HtmlService.createHtmlOutput(
      "<h2>BROTHER STUDIO</h2><p>कृपया अधिकृत Owner Gmail से Google Apps Script खोलें और access अनुमति दें।</p>"
    ).setTitle("BROTHER STUDIO Upload");
  }
  return HtmlService.createTemplateFromFile("Index")
    .evaluate()
    .setTitle("BROTHER STUDIO Drive Upload")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getUploadStatus() {
  const email = getOwnerEmail_();
  if (!email) throw new Error("यह Gmail BROTHER STUDIO Owner सूची में नहीं है।");
  const folder = DriveApp.getFolderById(CONFIG.FOLDER_ID);
  return { ok: true, email: email, folder: folder.getName(), maxBytes: CONFIG.MAX_FILE_BYTES };
}

function uploadMedia(payload) {
  const email = getOwnerEmail_();
  if (!email) throw new Error("Owner access denied.");
  if (!payload || !payload.name || !payload.mimeType || !payload.data) {
    throw new Error("फाइल की जानकारी अधूरी है।");
  }
  const bytes = Utilities.base64Decode(payload.data);
  if (bytes.length > CONFIG.MAX_FILE_BYTES) {
    throw new Error("एक फाइल की अधिकतम सीमा 15 MB है।");
  }
  const mime = String(payload.mimeType);
  if (!(mime.startsWith("image/") || mime.startsWith("video/"))) {
    throw new Error("सिर्फ फोटो और वीडियो अपलोड कर सकते हैं।");
  }
  const folder = DriveApp.getFolderById(CONFIG.FOLDER_ID);
  const safeName = String(payload.name).replace(/[\\\\/:*?"<>|]/g, "_");
  const blob = Utilities.newBlob(bytes, mime, safeName);
  const file = folder.createFile(blob);
  return { ok: true, name: file.getName(), id: file.getId(), url: file.getUrl(), type: mime.startsWith("video/") ? "video" : "image" };
}

function getOwnerEmail_() {
  const email = String(Session.getActiveUser().getEmail() || "").toLowerCase();
  return CONFIG.ALLOWED_OWNERS.indexOf(email) >= 0 ? email : "";
}
