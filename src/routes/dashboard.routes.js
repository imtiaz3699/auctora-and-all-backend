import { Router } from "express";
import { loginDashboard, signupDashboard, getAllUsers } from "../controller/dashboard.auth.controller.js";
import { dashboardAuthenticate } from "../middleware/dashboard.authenticate.js";

const router = Router();

router.post("/auth/dashboard-login",/* #swagger.tags = ['Dashboard'] */ loginDashboard);
router.post("/auth/dashboard-signup",/* #swagger.tags = ['Dashboard'] */ signupDashboard);

//user management
router.get("/user-management/get-all-users",dashboardAuthenticate,  getAllUsers);




export default router;