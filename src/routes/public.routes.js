import { Router } from 'express';
import { getFeaturedAuctions,getAllAuctionsPublic } from '../controller/auction.controller.js'
const router = Router();

router.get("/get-featured-auctions", getFeaturedAuctions);
router.get("/get-all-auctions", getAllAuctionsPublic);

export default router;