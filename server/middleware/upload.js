import multer from "multer";
const storage = multer.memoryStorage();
export const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 8 },
  fileFilter: (req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    const requestId = req.headers?.["x-request-id"] || `req_${Date.now()}`;

    // Log only metadata (no binary)
    console.log(`[multer][${requestId}] fileFilter`, {
      fieldname: file.fieldname,
      originalname: file.originalname,
      mimetype: file.mimetype,
      accepted: ok,
    });

    cb(ok ? null : new Error("Only JPG, PNG, WEBP allowed"), ok);
  },
});
