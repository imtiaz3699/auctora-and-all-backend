import { Router } from 'express';
import { createAuction, deleteAuction, getAllAuctions, getSingleAuction, updateAuction } from '../controller/auction.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post("/create-auction", 
    /* #swagger.tags = ['Auctions'] */
     authenticate, createAuction);
router.put("/update-auction/:id",/* #swagger.tags = ['Auctions'] */ authenticate, updateAuction);
router.get("/get-all-auction",/* #swagger.tags = ['Auctions'] */ authenticate, getAllAuctions);
router.get("/single-auction/:id",/* #swagger.tags = ['Auctions'] */ authenticate, getSingleAuction);
router.delete("/delete-auction/:id",/* #swagger.tags = ['Auctions'] */ authenticate, deleteAuction);

export default router;