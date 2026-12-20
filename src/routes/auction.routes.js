import { Router } from 'express';
import { toggleFeaturedAuction, updateAuctionStatus, createAuction, deleteAuction, getAllAuctions, getAuctionThumbnail, getSingleAuction, updateAuction } from '../controller/auction.controller.js';
import { authenticate } from '../middleware/auth.js';
import upload from '../config/multer.js';
import { dashboardAuthenticate } from '../middleware/dashboard.authenticate.js';
import { authorizePermissions } from '../middleware/auction/dashboard/authorizePermissions.js';
import { permission } from '../config/permissions.js';

const router = Router();

router.post("/create-auction",
    dashboardAuthenticate,
    authorizePermissions("auctions.create"),
    upload.single("thumbnail"),
    createAuction);
router.put("/update-auction/:id",
    dashboardAuthenticate,
    authorizePermissions("auctions.update"),
    upload.single("thumbnail"),
    updateAuction);
router.get("/get-all-auction",
    dashboardAuthenticate,
    authorizePermissions("auctions.read"),
    getAllAuctions);
router.get("/single-auction/:id",
    dashboardAuthenticate,
    authorizePermissions("auctions.read"),
    getSingleAuction);
router.delete("/delete-auction/:id",
    dashboardAuthenticate,
    authorizePermissions("auctions.delete"),
    deleteAuction);
router.put("/update-auction-status/:id",
    dashboardAuthenticate,
    authorizePermissions("auctions.update"),
    updateAuctionStatus);

router.put("/feature-auction/:id/:time",
    dashboardAuthenticate,
    authorizePermissions("auctions.update"),
    toggleFeaturedAuction)

router.get("/thumbnail/:thumbnailId",
    // dashboardAuthenticate,
    // authorizePermissions("auctions.read"),
    getAuctionThumbnail)




export default router;



