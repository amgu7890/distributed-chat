import { Router } from "express";
import MessageController from "../controllers/message.controller";
import { validate } from "../middlewares/validate.middlewares";
import { sendMessageSchema } from "../validators/message.validator";

const router = Router();

router.get("/:conversationId", MessageController.getMessages);
router.post("/", validate(sendMessageSchema), MessageController.sendMessages);

export default router;
