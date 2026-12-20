import { Router } from "express";

import userRoutes from "./user.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import userManagementDashboard from "../routes/auction/dashboard/dashboard.user.management.routes.js";
import auctionRoutes from "./auction.routes.js";
import lotsRoutes from "./lots.routes.js";
import uploadRoutes from "./upload.routes.js";
import roleRoutes from "./role.routes.js";
import auctionLotCategories from "./auctionLotCategories.routes.js";
import bidRoutes from './auction/bid.routes.js'
import dashboardBidRoutes from './auction/dashboard/bids.management.routes.js'
import favouriteRoutes from './auction/favourites.routes.js'
import publicRoutes from "./public.routes.js"
const router = Router();

// All application routes
router.use("/api/v1/users", userRoutes);
router.use("/api/v1/dashboard", dashboardRoutes);
router.use("/api/v1/dashboard/user-management", userManagementDashboard);
router.use("/api/v1/auction", auctionRoutes);
router.use("/api/v1/lots", lotsRoutes);
router.use("/api/v1/uploads", uploadRoutes);
router.use("/api/v1/role", roleRoutes);
router.use("/api/v1/lot-categories", auctionLotCategories)


//bid management
router.use("/api/v1/bid-management", bidRoutes)
router.use("/api/v1/bid-management/dashboard", dashboardBidRoutes)

//my favourites
router.use("/api/v1/favourite-management", favouriteRoutes)

// public routes
router.use("/api/v1/public-routes", publicRoutes)

export default router;