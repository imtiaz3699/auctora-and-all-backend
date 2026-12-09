import { Router } from 'express';
import { createLot, updateLot, getAllLots, getSingleLot, getLotsByAuctionId, deleteLot } from '../controller/lot.controller.js'
import { authenticate } from '../middleware/auth.js';
import upload from "../middleware/upload.middleware.js";
const router = Router();
router.post("/create-lot",
    // authenticate, 
    upload.array("images", 10),
    createLot);
router.put("/update-lot/:id", upload.array("images", 10), updateLot);
router.get("/get-all-lots",
    // authenticate, 
    getAllLots);
router.get("/get-single-lot/:id",
    // authenticate,
     getSingleLot);
router.get("/get-lots-by-auctionId/:auctionId",
    // authenticate,
     getLotsByAuctionId);
router.delete("/delete-lot/:id", 
    // authenticate, 
    deleteLot);
export default router;