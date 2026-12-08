import { Router } from 'express';
import { createDashboardUser, deleteUser, getAllUsers, updateUser } from '../../../controller/auction/dashboard/dashboard.user.management.controller.js';
import { dashboardAuthenticate } from '../../../middleware/dashboard.authenticate.js';

const router = Router();

router.post("/create-user",  createDashboardUser)
router.put("/update-user/:id",  updateUser)
router.get("/get-all-users",  getAllUsers)
router.delete("/delete-user/:id",  deleteUser)

export default router;