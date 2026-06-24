import cloudinary from "../config/cloudinary.js"; 
import { Readable } from "stream";

export const uploadBufferToCloudinary = (buffer, folder = "bazaar") =>
  new Promise((resolve, reject) => {
    const bufferBytes = buffer?.length ?? null;

    // Note: buffer contents are not logged
    console.log(`[cloudinary][uploadBufferToCloudinary] start`, {
      folder,
      bufferBytes,
    });

    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (err, result) => {
        if (err) {
          console.error(`[cloudinary][uploadBufferToCloudinary] failed`, {
            folder,
            bufferBytes,
            message: err?.message,
          });
          return reject(err);
        }

        console.log(`[cloudinary][uploadBufferToCloudinary] success`, {
          folder,
          publicId: result?.public_id,
          secureUrl: result?.secure_url,
        });

        return resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );

    Readable.from(buffer).pipe(stream);
  });
