import asyncHandler from "../utils/asyncHandler.js";
import {
  validateCreateListing,
} from "../validation/schemas.js";
import * as listingService from "../services/listing.service.js";

/**
 * Create new listing
 * POST /api/listings
 * Requires: Authorization header with Bearer token
 */
import { uploadBufferToCloudinary } from "../utils/cloudinaryUpload.js";

export const createListing = asyncHandler(async (req, res) => {
  const requestId = req.headers["x-request-id"] || `req_${Date.now()}`;

  console.log(`[createListing][${requestId}] start`, {
    method: req.method,
    path: req.originalUrl,
    userId: req.user?.id,
    bodyKeys: Object.keys(req.body || {}),
    filesCount: req.files?.length ?? 0,
  });

  // Coerce multipart strings back to their proper types
  const body = {
    ...req.body,
    askingPrice:   req.body.askingPrice   ? Number(req.body.askingPrice)   : undefined,
    stockQuantity: req.body.stockQuantity ? Number(req.body.stockQuantity) : undefined,
    negotiable:    req.body.negotiable === "true",
    tags: req.body.tags
      ? (Array.isArray(req.body.tags) ? req.body.tags : JSON.parse(req.body.tags))
      : [],
  };

  validateCreateListing(body);

  // Log received file metadata before Cloudinary upload
  if (req.files?.length) {
    console.log(`[createListing][${requestId}] received files`, {
      count: req.files.length,
      files: req.files.slice(0, 8).map((f, i) => ({
        i,
        mimetype: f.mimetype,
        sizeBytes: f.size,
        bufferBytes: f.buffer?.length ?? null,
        originalname: f.originalname,
      })),
    });
  }

  try {
    // Upload files to Cloudinary in parallel
    const images = req.files?.length
      ? await Promise.all(
          req.files.map((f, i) => {
            console.log(`[createListing][${requestId}] uploading image ${i}`, {
              mimetype: f.mimetype,
              sizeBytes: f.size,
            });
            return uploadBufferToCloudinary(f.buffer);
          })
        )
      : [];

    console.log(`[createListing][${requestId}] cloudinary uploads done`, {
      uploadedCount: images.length,
      first: images.slice(0, 2),
    });

    const listing = await listingService.createListingService(req.user.id, { ...body, images });

    res.status(201).json({ message: "Listing created successfully", listing });
  } catch (err) {
    console.error(`[createListing][${requestId}] cloudinary upload failed`, {
      message: err?.message,
      stack: err?.stack,
    });
    throw err;
  }
});

/**
 * Get listings with filtering and pagination
 * GET /api/listings
 * Query params: category, condition, minPrice, maxPrice, search, sortBy, sortOrder, page, limit
 */
export const getListings = asyncHandler(async (req, res) => {
  const result = await listingService.getListingsService(req.query);
  res.status(200).json(result);
});

/**
 * Get single listing by ID
 * GET /api/listings/:id
 */
export const getListingById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "Listing ID is required" });
  }

  const listing = await listingService.getListingByIdService(id);

  // Calculate average rating
  const avgRating =
    listing.reviews && listing.reviews.length > 0
      ? (listing.reviews.reduce((sum, r) => sum + r.rating, 0) / listing.reviews.length).toFixed(1)
      : 0;

  res.status(200).json({
    ...listing,
    avgRating,
  });
});

/**
 * Delete listing
 * DELETE /api/listings/:id
 * Requires: Authorization header with Bearer token
 */
export const deleteListing = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "Listing ID is required" });
  }

  const deletedListing = await listingService.deleteListingService(id, req.user.id);

  res.status(200).json({
    message: "Listing deleted successfully",
    listing: deletedListing,
  });
});

/**
 * Update listing
 * PATCH /api/listings/:id
 * Requires: Authorization header with Bearer token
 */
export const updateListing = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "Listing ID is required" });
  }

  const updatedListing = await listingService.updateListingService(id, req.user.id, req.body);

  res.status(200).json({
    message: "Listing updated successfully",
    listing: updatedListing,
  });
});
