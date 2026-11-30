import { Router } from 'express';
import { createAuction, deleteAuction, getAllAuctions, getSingleAuction, updateAuction } from '../controller/auction.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post("/create-auction", authenticate, createAuction);
router.put("/update-auction/:id", authenticate, updateAuction);
router.get("/get-all-auction", authenticate, getAllAuctions);
router.get("/single-auction/:id", authenticate, getSingleAuction);
router.delete("/delete-auction/:id", authenticate, deleteAuction);

export default router;