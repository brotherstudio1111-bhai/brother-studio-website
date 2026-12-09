const CONFIG = {
  FOLDER_ID: "1wVWoLjwdSFodoyXtvwHHZKpzgWiakFVm",
  ALLOWED_OWNERS: [
    "vishalparma.9696@gmail.com",
    "brotherstudio11.11@gmail.com"
  ],
  MAX_FILE_BYTES: 15 * 1024 * 1024
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("BROTHER STUDIO - Secure Media Upload")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

function getUploadStatus() {
  const email = getAuthorizedOwner_();
  const folder = DriveApp.getFolderById(CONFIG.FOLDER_ID);
  return {
    ok: true,
    owner: email,
    folderName: folder.getName(),
    maxFileMB: CONFIG.MAX_FILE_BYTES / (1024 * 1024)
  };
}

function uploadMedia(fileData) {
  const email = getAuthorizedOwner_();
  if (!fileData || !fileData.name || !fileData.mimeType || !fileData.base64) {
    throw new Error("File data missing. Please choose a file again.");
  }

  const bytes = Utilities.base64Decode(fileData.base64);
  if (bytes.length > CONFIG.MAX_FILE_BYTES) {
    throw new Error("Per-file limit is 15 MB. Please choose a smaller file.");
  }
  const mime = String(fileData.mimeType);
  if (!/^(image\/(jpeg|png|gif|webp|heic)|video\/(mp4|quicktime|webm))$/i.test(mime)) {
    throw new Error("Only common photo formats and MP4/MOV/WebM videos are allowed.");
  }

  const safeName = String(fileData.name).replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 120);
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd_HHmmss");
  const blob = Utilities.newBlob(bytes, mime, stamp + "_" + safeName);
  const folder = DriveApp.getFolderById(CONFIG.FOLDER_ID);
  const file = folder.createFile(blob);
  // Do not change file or folder sharing. The Drive folder remains Restricted.
  return {
    ok: true,
    name: file.getName(),
    url: file.getUrl(),
    size: file.getSize(),
    uploadedBy: email
  };
}

function getAuthorizedOwner_() {
  const email = String(Session.getActiveUser().getEmail() || "").toLowerCase();
  if (!email || CONFIG.ALLOWED_OWNERS.indexOf(email) === -1) {
    throw new Error("Owner access denied. Sign in to Apps Script with one of the two authorized owner Google accounts.");
  }
  return email;
}
