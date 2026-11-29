import { Router } from "express";

import AuthController from "../controllers/auth.controller";
import { validate } from "../middlewares/validate.middlewares";
import { authMiddleware } from "../middlewares/auth.middlewares";
import { signupSchema, signinSchema } from "../validators/auth.validators";

const router = Router();

router.post("/signup", validate(signupSchema), AuthController.signup);
router.post("/signin", validate(signinSchema), AuthController.signin);
router.get("/me", authMiddleware, AuthController.me);
export default router;
