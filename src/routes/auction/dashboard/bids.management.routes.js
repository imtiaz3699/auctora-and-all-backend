import { Router } from "express";
import { getAllBids } from '../../../controller/auction/dashboard/bid.management.controller.js'
import { dashboardAuthenticate } from '../../../middleware/dashboard.authenticate.js'
import { authorizePermissions } from "../../../middleware/auction/dashboard/authorizePermissions.js";
const router = Router();

router.get("/get-all-bids", dashboardAuthenticate,authorizePermissions("bids.read"), getAllBids);
// router.get("/get-my-bids", dashboardAuthenticate, getMyBids);

export default router;