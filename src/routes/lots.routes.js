import { Router } from 'express';
import { createLot, updateLot, getAllLots, getSingleLot, getLotsByAuctionId, deleteLot } from '../controller/lot.controller.js'
import { authenticate } from '../middleware/auth.js';
import  upload  from "../middleware/upload.middleware.js";
const router = Router();
router.post("/create-lot", /* #swagger.tags = ['Lots'] */ authenticate, upload.array("images",10), createLot);
router.put("/update-lot/:id",/* #swagger.tags = ['Lots'] */ authenticate, updateLot);
router.get("/get-all-lots",/* #swagger.tags = ['Lots'] */ authenticate, getAllLots);
router.get("/get-single-lot/:id",/* #swagger.tags = ['Lots'] */ authenticate, getSingleLot);
router.get("/get-lots-by-auctionId/:auctionId",/* #swagger.tags = ['Lots'] */ authenticate, getLotsByAuctionId);
router.delete("/delete-lot/:id",/* #swagger.tags = ['Lots'] */ authenticate, deleteLot);
export default router;