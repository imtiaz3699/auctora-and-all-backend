import { Router } from "express";
import {
    createAuctionLotCategory,
    getAuctionLotCategories,
    getAuctionLotCategoryById,
    updateAuctionLotCategory,
    deleteAuctionLotCategory
} from "../controller/auctionLot.categories.controller.js";

import { dashboardAuthenticate } from "../middleware/dashboard.authenticate.js";
import { authorizePermissions } from "../middleware/auction/dashboard/authorizePermissions.js";

const router = Router();

router.post(
    "/create-auction-lot-category",
    dashboardAuthenticate,
    authorizePermissions("category.create"),
    createAuctionLotCategory
);

router.get(
    "/get-all-auction-lot-categories",
    dashboardAuthenticate,
    authorizePermissions("category.read"),
    getAuctionLotCategories
);

router.get(
    "/get-auction-lot-category/:id",
    dashboardAuthenticate,
    authorizePermissions("category.read"),
    getAuctionLotCategoryById
);

router.put(
    "/update-auction-lot-category/:id",
    dashboardAuthenticate,
    authorizePermissions("category.update"),
    updateAuctionLotCategory
);

router.delete(
    "/delete-auction-lot-category/:id",
    dashboardAuthenticate,
    authorizePermissions("category.delete"),
    deleteAuctionLotCategory
);

export default router;