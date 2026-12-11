import { Router } from "express";
import { createBid } from "../../controller/auction/bid.controller.js";

const router = Router();

router.post("/add-bid",createBid);

export default router;