import multer from "multer";
import { databaseStorage } from "../storage/fileStore";

// Les fichiers sont rangés dans la base de données (voir storage/fileStore.ts).

// Les navigateurs envoient le nom des fichiers en UTF-8, mais multer le lit en latin1 par défaut :
// « développeur.png » devenait « dÃ©veloppeur.png ». On lui indique le bon encodage.
// (Option de multer absente de ses types TypeScript, d'où l'objet à part.)
const UTF8_FILE_NAMES = { defParamCharset: "utf8" };

// --- Fichiers envoyés par le public (contributions) ---
// Ils ne sont PAS servis publiquement : seuls les modérateurs y accèdent,
// via /contributions/:id/files/:index (ou le public une fois la contribution publiée).
const CONTRIBUTION_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "audio/mpeg",
  "audio/wav",
  "audio/mp4",
];

export const upload = multer({
  ...UTF8_FILE_NAMES,
  storage: databaseStorage("contributions"),
  limits: { fileSize: 20 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => cb(null, CONTRIBUTION_TYPES.includes(file.mimetype)),
});

// --- Médias publiés par l'équipe (photos, audio, vidéo des fiches, plan du fort) ---
// Servis publiquement sur /media.
const MEDIA_TYPES = [...CONTRIBUTION_TYPES, "image/gif", "video/mp4", "video/webm", "audio/webm", "audio/ogg"];

export const mediaUpload = multer({
  ...UTF8_FILE_NAMES,
  storage: databaseStorage("media"),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, MEDIA_TYPES.includes(file.mimetype)),
});

// --- Images publiées par les membres de la communauté ---
// Servies publiquement sur /community-media (images uniquement).
export const communityUpload = multer({
  ...UTF8_FILE_NAMES,
  storage: databaseStorage("community"),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)),
});
