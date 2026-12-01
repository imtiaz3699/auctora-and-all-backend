import express from "express";
import upload from "../middleware/upload.middleware.js";
import { uploadImages } from "../controller/upload.controller.js";

const router = express.Router();

router.post(
    "/images",
    upload.array("images", 10),
    uploadImages
);

export default router;