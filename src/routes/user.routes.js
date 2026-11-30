import { Router } from 'express';
import { getRefreshedAccessToken, login, logout, signup } from '../controller/user.controller.js'

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/get-refreshed-access-token", getRefreshedAccessToken);
router.get("/logout", logout);


export default router;