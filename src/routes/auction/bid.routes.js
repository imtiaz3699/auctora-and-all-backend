import { Router } from "express";
import { createBid, getMyBids } from "../../controller/auction/bid.controller.js";
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.post("/add-bid", authenticate, createBid);
router.get("/get-my-bids", authenticate, getMyBids);

export default router;