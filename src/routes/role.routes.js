import express from "express";
import { dashboardAuthenticate } from "../middleware/dashboard.authenticate.js";
import { createRole, deleteRole, getAllRoles, getPermissions, updateRole } from "../controller/auction/dashboard/role.controller.js";
const router = express.Router();

router.post(
    "/create-role",
    dashboardAuthenticate,
    createRole
);
router.put(
    "/update-role/:id",
    dashboardAuthenticate,
    updateRole
);

router.get("/get-all-auction-dashboard-roles",dashboardAuthenticate,  getAllRoles);
router.delete("/delete-role/:roleId", dashboardAuthenticate, deleteRole);

router.get("/get-all-permissions", dashboardAuthenticate, getPermissions);

export default router;