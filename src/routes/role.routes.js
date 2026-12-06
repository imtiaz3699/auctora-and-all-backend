import express from "express";
import { dashboardAuthenticate } from "../middleware/dashboard.authenticate.js";
import { createRole, deleteRole, getAllRoles } from "../controller/role.controller.js";
const router = express.Router();

router.post(
    "/create-role",
    dashboardAuthenticate,
    createRole
);

router.get("/get-all-roles", dashboardAuthenticate, getAllRoles);
router.delete("/delete-roll", dashboardAuthenticate, deleteRole);

export default router;