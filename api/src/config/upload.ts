import multer from "multer";
import path from "node:path";
import crypto from "node:crypto";
import { AppError } from "../utils/app-error";

export const UPLOADS_FOLDER = path.resolve(__dirname, "..", "..", "uploads");

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS_FOLDER,
    filename: (_req, file, cb) => {
      const hash = crypto.randomBytes(8).toString("hex");
      cb(null, `${hash}-${file.originalname.replace(/\s+/g, "_")}`);
    },
  }),
  limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return cb(new AppError("Envie uma imagem JPG, PNG ou WEBP"));
    }
    cb(null, true);
  },
});
