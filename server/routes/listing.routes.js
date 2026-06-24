import express from "express"
import protect from "../middleware/authMiddleware.js";
import {upload} from "../middleware/upload.js";
import { createListing, getListings, getListingById } from "../controllers/listingController.js";

const router = express.Router();

// Temporary debug — remove after fix
router.post("/", protect, (req, res, next) => {
  console.log("[route] hit before multer", {
    contentType: req.headers["content-type"],
    filesCount: req.files?.length ?? "not yet parsed",
  });
  next();
}, upload.array("images", 8), (req, res, next) => {
  console.log("[route] hit after multer", {
    filesCount: req.files?.length ?? 0,
  });
  next();
}, createListing);

router.post("/", protect, upload.array("images", 8), createListing);
router.get("/", getListings);
router.get("/:id", getListingById);

export default router;