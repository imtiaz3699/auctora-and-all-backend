import { Router } from 'express';
import { toggleFeaturedLot, createLot, updateLot, getAllLots, getSingleLot, getLotsByAuctionId, deleteLot } from '../controller/lot.controller.js'
import { authenticate } from '../middleware/auth.js';
import upload from "../middleware/upload.middleware.js";
import { dashboardAuthenticate } from '../middleware/dashboard.authenticate.js';
import { authorizePermissions } from '../middleware/auction/dashboard/authorizePermissions.js';
const router = Router();
router.post("/create-lot",
    dashboardAuthenticate,
    authorizePermissions("lots.create"),
    upload.array("images", 10),
    createLot);
router.put("/update-lot/:id",
    dashboardAuthenticate,
    authorizePermissions("lots.update"),
    upload.array("images", 10), updateLot);
router.get("/get-all-lots",
    dashboardAuthenticate,
    authorizePermissions("lots.read"),
    getAllLots);
router.get("/get-single-lot/:id",
    dashboardAuthenticate,
    authorizePermissions("lots.read"),
    getSingleLot);
router.get("/get-lots-by-auctionId/:auctionId",
    dashboardAuthenticate,
    authorizePermissions("lots.read"),
    getLotsByAuctionId);
router.delete("/delete-lot/:id",
    dashboardAuthenticate,
    authorizePermissions("lots.delete"),
    deleteLot);

router.put("/toggle-featured-lots/:id/:time",
    // dashboardAuthenticate,
    // authorizePermissions("lot.update"),
    toggleFeaturedLot)
export default router;