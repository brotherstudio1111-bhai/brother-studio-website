const CONFIG = {
  PROJECT_ID: "brother-studio",
  API_KEY: "AIzaSyD9ufUE035Klyi57nx5aS3-TrtGKVO5FVw",
  FOLDER_ID: "1wVWoLjwdSFodoyXtvwHHZKpzgWiakFVm",
  ALLOWED_OWNERS: ["vishalparma.9696@gmail.com", "brotherstudio11.11@gmail.com"],
  MAX_FILE_BYTES: 15 * 1024 * 1024
};

function doGet() {
  return HtmlService.createTemplateFromFile("Index").evaluate()
    .setTitle("BROTHER STUDIO Album Upload")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getUploadStatus(idToken, albumId) {
  const owner = verifyOwner_(idToken);
  const album = getAlbum_(idToken, albumId);
  return {
    ok: true, email: owner.email, albumName: album.name || "Album",
    published: album.published === true, maxBytes: CONFIG.MAX_FILE_BYTES,
    existing: listRootFiles_()
  };
}

function uploadMedia(payload) {
  if (!payload || !payload.name || !payload.mimeType || !payload.data || !payload.albumId) {
    throw new Error("फाइल या Album की जानकारी अधूरी है।");
  }
  const owner = verifyOwner_(payload.idToken);
  const album = getAlbum_(payload.idToken, payload.albumId);
  const bytes = Utilities.base64Decode(payload.data);
  if (bytes.length > CONFIG.MAX_FILE_BYTES) throw new Error("एक फाइल की अधिकतम सीमा 15 MB है।");
  const mime = String(payload.mimeType);
  if (!(mime.startsWith("image/") || mime.startsWith("video/"))) throw new Error("सिर्फ फोटो और वीडियो अपलोड कर सकते हैं।");

  const folder = DriveApp.getFolderById(CONFIG.FOLDER_ID);
  const safeName = String(payload.name).replace(/[\\\\/:*?"<>|]/g, "_");
  const file = folder.createFile(Utilities.newBlob(bytes, mime, safeName));
  try {
    applyFileVisibility_(file, album.published === true);
    const type = mime.startsWith("video/") ? "video" : "image";
    const url = type === "video"
      ? "https://drive.google.com/file/d/" + file.getId() + "/preview"
      : "https://drive.google.com/uc?export=view&id=" + file.getId();
    createMediaRecord_(payload.idToken, payload.albumId, file, {
      name: file.getName(), type: type, url: url, driveFileId: file.getId(),
      uploadedBy: owner.email, createdAt: new Date().toISOString()
    });
    return { ok: true, name: file.getName(), id: file.getId(), type: type, album: album.name || "Album" };
  } catch (err) {
    file.setTrashed(true);
    throw err;
  }
}

function attachExistingMedia(payload) {
  if (!payload || !payload.fileId || !payload.albumId) throw new Error("ফাইল বা Album নির্বাচন করুন।");
  const owner = verifyOwner_(payload.idToken);
  const album = getAlbum_(payload.idToken, payload.albumId);
  const file = DriveApp.getFileById(payload.fileId);
  if (!isInRootFolder_(file)) throw new Error("শুধু BROTHER STUDIO media folder की फाइल जोड़ी जा सकती है।");
  const mime = file.getMimeType();
  if (!(mime.startsWith("image/") || mime.startsWith("video/"))) throw new Error("यह फोटो या वीडियो फाइल नहीं है।");
  applyFileVisibility_(file, album.published === true);
  const type = mime.startsWith("video/") ? "video" : "image";
  const url = type === "video"
    ? "https://drive.google.com/file/d/" + file.getId() + "/preview"
    : "https://drive.google.com/uc?export=view&id=" + file.getId();
  createMediaRecord_(payload.idToken, payload.albumId, file, {
    name: file.getName(), type: type, url: url, driveFileId: file.getId(),
    uploadedBy: owner.email, createdAt: new Date().toISOString()
  });
  return { ok: true, name: file.getName(), id: file.getId(), type: type };
}

function syncAlbumSharing(payload) {
  if (!payload || !payload.albumId) throw new Error("Album ID missing.");
  verifyOwner_(payload.idToken);
  const album = getAlbum_(payload.idToken, payload.albumId);
  const docs = listMediaRecords_(payload.idToken, payload.albumId);
  let changed = 0;
  docs.forEach(item => {
    const id = item.fields && item.fields.driveFileId && item.fields.driveFileId.stringValue;
    if (!id) return;
    try {
      applyFileVisibility_(DriveApp.getFileById(id), album.published === true);
      changed++;
    } catch (e) {
      // Continue syncing other files; the owner can see the final count.
    }
  });
  return { ok: true, published: album.published === true, changed: changed };
}

function listRootFiles_() {
  const folder = DriveApp.getFolderById(CONFIG.FOLDER_ID);
  const files = folder.getFiles();
  const out = [];
  while (files.hasNext()) {
    const f = files.next();
    const mime = f.getMimeType();
    if (mime.startsWith("image/") || mime.startsWith("video/")) {
      out.push({ id: f.getId(), name: f.getName(), mimeType: mime, size: f.getSize() });
    }
  }
  return out;
}

function isInRootFolder_(file) {
  const parents = file.getParents();
  while (parents.hasNext()) if (parents.next().getId() === CONFIG.FOLDER_ID) return true;
  return false;
}

function applyFileVisibility_(file, published) {
  if (published) file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  else file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
}

function verifyOwner_(idToken) {
  if (!idToken) throw new Error("Owner login token missing. Dashboard से फिर से Upload खोलें।");
  const response = UrlFetchApp.fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(CONFIG.API_KEY),
    { method: "post", contentType: "application/json", payload: JSON.stringify({ idToken: idToken }), muteHttpExceptions: true }
  );
  const data = JSON.parse(response.getContentText() || "{}");
  const user = data.users && data.users[0];
  const email = String(user && user.email || "").toLowerCase();
  if (response.getResponseCode() !== 200 || !user || user.emailVerified !== true || CONFIG.ALLOWED_OWNERS.indexOf(email) < 0) {
    throw new Error("Owner verification failed. कृपया अधिकृत verified Google Owner account से login करें।");
  }
  return { email: email };
}

function getAlbum_(idToken, albumId) {
  if (!/^[A-Za-z0-9_-]{1,150}$/.test(String(albumId || ""))) throw new Error("Invalid Album.");
  const doc = firestoreRequest_("get", "events/" + albumId, idToken);
  if (!doc.fields) throw new Error("Album नहीं मिला।");
  return {
    name: doc.fields.name && doc.fields.name.stringValue || "Album",
    published: doc.fields.published && doc.fields.published.booleanValue === true
  };
}

function createMediaRecord_(idToken, albumId, file, media) {
  const fields = {
    name: { stringValue: media.name },
    type: { stringValue: media.type },
    url: { stringValue: media.url },
    driveFileId: { stringValue: media.driveFileId },
    uploadedBy: { stringValue: media.uploadedBy },
    createdAt: { timestampValue: media.createdAt }
  };
  firestoreRequest_("post", "events/" + albumId + "/media", idToken, {
    documentId: file.getId(), fields: fields
  });
}

function listMediaRecords_(idToken, albumId) {
  const result = firestoreRequest_("list", "events/" + albumId + "/media", idToken);
  return result.documents || [];
}

function firestoreRequest_(method, path, idToken, body) {
  const base = "https://firestore.googleapis.com/v1/projects/" + CONFIG.PROJECT_ID +
    "/databases/(default)/documents/" + path;
  const url = method === "post" ? base + "?documentId=" + encodeURIComponent(body.documentId) : base;
  const options = {
    method: method === "post" ? "post" : "get",
    headers: { Authorization: "Bearer " + idToken },
    muteHttpExceptions: true
  };
  if (method === "post") {
    options.contentType = "application/json";
    options.payload = JSON.stringify({ fields: body.fields });
  }
  const response = UrlFetchApp.fetch(url, options);
  const text = response.getContentText() || "{}";
  const data = JSON.parse(text);
  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300) {
    throw new Error(data.error && data.error.message || "Firestore request failed (" + response.getResponseCode() + ").");
  }
  return data;
}


function getLogoUploadStatus(idToken) {
  const owner = verifyOwner_(idToken);
  return { ok: true, email: owner.email };
}

function uploadBrandLogo(payload) {
  if (!payload || !payload.data || !payload.mimeType) throw new Error("Logo image missing.");
  const owner = verifyOwner_(payload.idToken);
  const mime = String(payload.mimeType);
  if (!mime.startsWith("image/")) throw new Error("सिर्फ image logo upload कर सकते हैं।");
  const bytes = Utilities.base64Decode(payload.data);
  if (bytes.length > 5 * 1024 * 1024) throw new Error("Logo 5 MB से छोटा होना चाहिए।");
  const root = DriveApp.getFolderById(CONFIG.FOLDER_ID);
  const folders = root.getFoldersByName("BROTHER STUDIO WEBSITE BRANDING");
  const folder = folders.hasNext() ? folders.next() : root.createFolder("BROTHER STUDIO WEBSITE BRANDING");
  const safeName = String(payload.name || "studio-logo").replace(/[\\\\/:*?"<>|]/g, "_");
  // Keep previous branding files as recovery copies; do not trash them before the new logo is saved.
  const file = folder.createFile(Utilities.newBlob(bytes, mime, safeName));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const logoUrl = "https://drive.google.com/uc?export=view&id=" + file.getId();
  const fields = {
    logoUrl: { stringValue: logoUrl },
    driveFileId: { stringValue: file.getId() },
    updatedBy: { stringValue: owner.email },
    updatedAt: { timestampValue: new Date().toISOString() }
  };
  const url = "https://firestore.googleapis.com/v1/projects/" + CONFIG.PROJECT_ID + "/databases/(default)/documents/settings/branding?updateMask.fieldPaths=logoUrl&updateMask.fieldPaths=driveFileId&updateMask.fieldPaths=updatedBy&updateMask.fieldPaths=updatedAt";
  const response = UrlFetchApp.fetch(url, {
    method: "patch",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + payload.idToken },
    payload: JSON.stringify({ fields: fields }),
    muteHttpExceptions: true
  });
  const result = JSON.parse(response.getContentText() || "{}");
  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300) {
    file.setTrashed(true);
    throw new Error(result.error && result.error.message || "Logo settings save failed.");
  }
  return { ok: true, logoUrl: logoUrl, name: file.getName() };
}

function doPost(e) {
  try {
    const payload = JSON.parse(e && e.postData && e.postData.contents || "{}");
    const result = syncAlbumSharing(payload);
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
