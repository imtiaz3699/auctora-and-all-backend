import { Router } from 'express';
import { createDashboardUser, deleteUser, getAllUsers, updateUser } from '../../../controller/auction/dashboard/dashboard.user.management.controller.js';
import { dashboardAuthenticate } from '../../../middleware/dashboard.authenticate.js';
import { authorizePermissions } from '../../../middleware/auction/dashboard/authorizePermissions.js';

const router = Router();

router.post("/create-user",
    dashboardAuthenticate,
    // authorizePermissions('users.create'),
    createDashboardUser)
router.put("/update-user/:id",
    dashboardAuthenticate,
    // authorizePermissions('users.update'),
    updateUser)
router.get("/get-all-users",
    dashboardAuthenticate,
    // authorizePermissions('users.read'),
    getAllUsers)
router.delete("/delete-user/:id",
    dashboardAuthenticate,
    // authorizePermissions('users.delete'), 
    deleteUser)

export default router;