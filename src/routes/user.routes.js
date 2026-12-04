import { Router } from 'express';
import { getRefreshedAccessToken, login, logout, signup } from '../controller/user.controller.js'

const router = Router();

router.post("/signup", /* #swagger.tags = ['Users'] */ /* #swagger.path = '/api/v1/users/signup' */ signup);
router.post("/login", /* #swagger.tags = ['Users'] */ login);
router.get("/get-refreshed-access-token", /* #swagger.tags = ['Users'] */ getRefreshedAccessToken);
router.get("/logout", /* #swagger.tags = ['Users'] */ logout);


export default router;