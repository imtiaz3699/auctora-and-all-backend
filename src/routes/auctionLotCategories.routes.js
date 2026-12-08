import { Router } from "express";
import {
    createAuctionLotCategory,
    getAuctionLotCategories,
    getAuctionLotCategoryById,
    updateAuctionLotCategory,
    deleteAuctionLotCategory
} from "../controller/auctionLot.categories.controller.js";

import { dashboardAuthenticate } from "../middleware/dashboard.authenticate.js";

const router = Router();

router.post(
    "/create-auction-lot-category",
    // dashboardAuthenticate,
    createAuctionLotCategory
);

router.get(
    "/get-all-auction-lot-categories",
    // dashboardAuthenticate,
    getAuctionLotCategories
);

router.get(
    "/get-auction-lot-category/:id",
    // dashboardAuthenticate,
    getAuctionLotCategoryById
);

router.put(
    "/update-auction-lot-category/:id",
    // dashboardAuthenticate,
    updateAuctionLotCategory
);

router.delete(
    "/delete-auction-lot-category/:id",
    // dashboardAuthenticate,
    deleteAuctionLotCategory
);

export default router;