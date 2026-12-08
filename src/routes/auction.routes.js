import { Router } from 'express';
import { createAuction, deleteAuction, getAllAuctions, getAuctionThumbnail, getSingleAuction, updateAuction } from '../controller/auction.controller.js';
import { authenticate } from '../middleware/auth.js';
import upload from '../config/multer.js';

const router = Router();

router.post("/create-auction",
     authenticate,
    upload.single("thumbnail"),
    createAuction);
router.put("/update-auction/:id",/* #swagger.tags = ['Auctions'] */ authenticate, updateAuction);
router.get("/get-all-auction",/* #swagger.tags = ['Auctions'] */ authenticate, getAllAuctions);
router.get("/single-auction/:id",/* #swagger.tags = ['Auctions'] */ authenticate, getSingleAuction);
router.delete("/delete-auction/:id",/* #swagger.tags = ['Auctions'] */ authenticate, deleteAuction);
router.get("/thumbnail/:thumbnailId",getAuctionThumbnail)

export default router;