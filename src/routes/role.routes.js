import express from "express";
import { dashboardAuthenticate } from "../middleware/dashboard.authenticate.js";
import { createRole, deleteRole, getAllRoles, getPermissions, updateRole } from "../controller/role.controller.js";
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

router.get("/get-all-roles", dashboardAuthenticate, getAllRoles);
router.delete("/delete-role/:roleId", dashboardAuthenticate, deleteRole);

router.get("/get-all-permissions", dashboardAuthenticate, getPermissions);

export default router;