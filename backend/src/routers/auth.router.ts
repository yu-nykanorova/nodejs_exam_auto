import { Router } from "express";

import { authController } from "../controllers/auth.controller.js";
import { ActionTokenTypeEnum } from "../enums/action-token-type.enum.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { commonMiddleware } from "../middlewares/common.middleware.js";
import { UserValidator } from "../validators/user.validator.js";

const router = Router();

router.post(
    "/sign-up/seller",
    commonMiddleware.isBodyValid(UserValidator.createSeller),
    authController.signUpSeller,
);
router.post(
    "/sign-up/buyer",
    commonMiddleware.isBodyValid(UserValidator.create),
    authController.signUpBuyer,
);

router.post(
    "/login",
    commonMiddleware.isBodyValid(UserValidator.login),
    authController.login,
);

router.post(
    "/refresh",
    authMiddleware.checkRefreshToken,
    authController.refresh,
);

router.post(
    "/forgot-password",
    commonMiddleware.isBodyValid(UserValidator.sendEmail),
    authController.forgotPasswordSendEmail,
);

router.put(
    "/forgot-password",
    authMiddleware.checkActionToken(ActionTokenTypeEnum.FORGOT_PASSWORD),
    commonMiddleware.isBodyValid(UserValidator.resetPassword),
    authController.forgotPasswordChange,
);

router.put(
    "/change-password",
    authMiddleware.checkAccessToken,
    commonMiddleware.isBodyValid(UserValidator.changePassword),
    authController.changePassword,
);

router.put(
    "/set-password",
    authMiddleware.checkActionToken(ActionTokenTypeEnum.CREATE_PASSWORD),
    commonMiddleware.isBodyValid(UserValidator.setNewPassword),
    authController.setPassword,
);

router.post("/logout", authMiddleware.checkRefreshToken, authController.logout);

export const authRouter = router;
