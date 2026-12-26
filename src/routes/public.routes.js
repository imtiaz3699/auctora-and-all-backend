import { Router } from 'express';
import { getFeaturedAuctions, getAllAuctionsPublic } from '../controller/auction.controller.js'
import { getAllCategories } from "../controller/auctionLot.categories.controller.js"
import { getAllLotsPublic,getAllFeaturedLots,getSingleLotPublic } from '../controller/lot.controller.js'
const router = Router();

router.get("/get-featured-auctions", getFeaturedAuctions);
router.get("/get-all-auctions", getAllAuctionsPublic);

//categories
router.get("/get-all-categories", getAllCategories)

//lots
router.get("/get-all-lots", getAllLotsPublic)
router.get("/get-featured-lots", getAllFeaturedLots)
router.get("/get-single-lot/:id", getSingleLotPublic)
export default router;