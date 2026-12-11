import { Router } from "express";
import { addOrRemoveFavourite,getMyFavourites } from '../../controller/auction/favourite.controller.js'
import { authenticate } from "../../middleware/auth.js";

const router = Router();

router.post("/add-or-remove-favourites", authenticate, addOrRemoveFavourite);
router.get("/get-my-favourites", authenticate, getMyFavourites);

export default router;