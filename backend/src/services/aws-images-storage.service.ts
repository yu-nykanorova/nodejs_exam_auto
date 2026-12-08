import { randomUUID } from "node:crypto";
import path from "node:path";

import { UploadApiResponse, v2 as cloudinary } from "cloudinary";
import { UploadedFile } from "express-fileupload";

import { config } from "../configs/config";
import { FileItemsTypeEnum } from "../enums/file-items-type.enum";

class CloudinaryImagesStorageService {
    constructor() {
        cloudinary.config({
            cloud_name: config.CLOUDINARY_CLOUD_NAME,
            api_key: config.CLOUDINARY_API_KEY,
            api_secret: config.CLOUDINARY_API_SECRET,
        });
    }

    public async uploadFile(
        file: UploadedFile,
        itemType: FileItemsTypeEnum,
        itemId: string,
    ): Promise<string> {
        try {
            const folder = `${itemType}/${itemId}`;
            const fileNameWithoutExt = randomUUID();
            const ext = path.extname(file.name);

            const result = await new Promise<UploadApiResponse>(
                (resolve, reject) => {
                    const uploadStream = cloudinary.uploader.upload_stream(
                        {
                            folder,
                            public_id: fileNameWithoutExt,
                            resource_type: "image",
                        },
                        (error, uploadResult) => {
                            if (error || !uploadResult) {
                                return reject(error);
                            }
                            resolve(uploadResult);
                        },
                    );

                    uploadStream.end(file.data);
                },
            );

            return `${result.public_id}${ext}`;
        } catch (error) {
            console.error("Error upload:", error);
            throw error;
        }
    }

    public async deleteFile(filePath: string): Promise<void> {
        try {
            const parsed = path.parse(filePath);
            const publicId = parsed.dir
                ? `${parsed.dir}/${parsed.name}`
                : parsed.name;

            await cloudinary.uploader.destroy(publicId);
        } catch (error) {
            console.error("Error delete:", error);
            throw error;
        }
    }
}

export const awsImagesStorageService = new CloudinaryImagesStorageService();
