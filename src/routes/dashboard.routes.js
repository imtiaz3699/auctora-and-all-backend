import { Router } from "express";
import { loginDashboard, signupDashboard, getAllUsers } from "../controller/dashboard.auth.controller.js";

const router = Router();

router.post("/auth/dashboard-login", loginDashboard);
router.post("/auth/dashboard-signup", signupDashboard);

export default router;