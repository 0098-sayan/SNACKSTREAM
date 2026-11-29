const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const env = require("../config/env");

let imagekit = null;
function getImageKit() {
  if (!imagekit) {
    const ImageKit = require("imagekit");
    imagekit = new ImageKit({
      publicKey: process.env.IMAGE_KIT_PUBLIC_KEY,
      privateKey: process.env.IMAGE_KIT_PRIVATE_KEY,
      urlEndpoint: process.env.IMAGE_KIT_URL_ENDPOINT,
    });
  }
  return imagekit;
}

const extFor = (file) => {
  const fromName = path.extname(file.originalname || "").toLowerCase();
  if (/^\.[a-z0-9]{2,5}$/.test(fromName)) return fromName;
  const sub = (file.mimetype || "video/mp4").split("/")[1] || "mp4";
  return "." + sub.replace(/[^a-z0-9]/g, "").slice(0, 5);
};

/** Uploads a multer file. Returns { url, fileId }. */
async function uploadFile(file) {
  const fileName = `${crypto.randomUUID()}${extFor(file)}`;

  if (env.STORAGE_DRIVER === "imagekit") {
    const result = await getImageKit().upload({
      file: file.buffer,
      fileName,
      folder: "/snackstream",
    });
    return { url: result.url, fileId: `ik:${result.fileId}` };
  }

  await fs.mkdir(env.UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(env.UPLOADS_DIR, fileName), file.buffer);
  return { url: `${env.PUBLIC_URL}/uploads/${fileName}`, fileId: `local:${fileName}` };
}

/** Best-effort delete; never throws. */
async function deleteFile(fileId) {
  if (!fileId) return;
  try {
    if (fileId.startsWith("ik:")) {
      await getImageKit().deleteFile(fileId.slice(3));
    } else if (fileId.startsWith("local:")) {
      const name = path.basename(fileId.slice(6));
      await fs.unlink(path.join(env.UPLOADS_DIR, name));
    }
  } catch (err) {
    console.warn("[storage] failed to delete", fileId, err.message);
  }
}

module.exports = { uploadFile, deleteFile };
