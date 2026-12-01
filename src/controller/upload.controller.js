import { uploadToCloudinary } from "../services/services.cloudinary.js";

export const uploadImages = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one image.",
            });
        }

        const uploadedImages = await Promise.all(
            req.files.map((file) =>
                uploadToCloudinary(file.buffer, "auction-lots")
            )
        );

        return res.status(200).json({
            success: true,
            message: "Images uploaded successfully.",
            data: uploadedImages,
        });

    } catch (error) {
        console.error("Cloudinary upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload images.",
        });
    }
};