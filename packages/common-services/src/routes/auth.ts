import { Router } from "express";
import Auth from "./../controllers/auth";

const auth = new Auth();
const router = Router();

router.post("/login", auth.login);
router.post("/signup", auth.signup);
router.get("/refresh", auth.refreshToken);

export default router;
