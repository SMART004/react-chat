import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Fichier -> uploads/<timestamp>-<originalname>
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const MAX_BYTES = 300 * 1024 * 1024; // 300 MB (ajuste selon besoin)

const fileFilter = (req: any, file: any, cb: multer.FileFilterCallback) => {
  const allowed = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/gif",
    "video/mp4",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error("Type de fichier non supporté"));
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  limits: { fileSize: MAX_BYTES },
  fileFilter,
});
