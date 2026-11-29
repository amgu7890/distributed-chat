import { Router } from "express";
import ConversationController from "../controllers/conversation.controller";
import { validate } from "../middlewares/validate.middlewares";
import {
  createDmScheama,
  createGroupSchema,
} from "../validators/conversation.validator";

const router = Router();
router.post(
  "/dm",
  validate(createDmScheama),
  ConversationController.createOrGetDM,
);
router.post(
  "/group",
  validate(createGroupSchema),
  ConversationController.createGroup,
);

router.get("/", ConversationController.getMyConversations);
export default router;
