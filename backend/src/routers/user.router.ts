import { Router } from "express";

import { fileConstants } from "../constants/file.constants.js";
import { userController } from "../controllers/user.controller.js";
import { FileTypeEnum } from "../enums/file-type.enum.js";
import { PermissionsEnum } from "../enums/permissions.enum.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { commonMiddleware } from "../middlewares/common.middleware.js";
import { permissionsMiddleware } from "../middlewares/permissions.middleware.js";
import { AdvertValidator } from "../validators/advert.validator.js";
import { UserValidator } from "../validators/user.validator.js";

const router = Router();

router.get(
    "/",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.READ_USERS),
    commonMiddleware.isQueryValid(UserValidator.query),
    userController.getAllUsers,
);

router.get(
    "/me",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.READ_PROFILE),
    userController.getMe,
);
router.get(
    "/me/adverts",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.READ_OWN_ADVERTS),
    commonMiddleware.isQueryValid(AdvertValidator.query),
    userController.getMeAdverts,
);
router.put(
    "/me",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.UPDATE_PROFILE),
    commonMiddleware.isBodyValid(UserValidator.update),
    userController.updateMe,
);
router.patch(
    "/me/account-type",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.MANAGE_ACCOUNT_TYPE),
    commonMiddleware.isBodyValid(UserValidator.updateAccountType),
    userController.updateMeAccountType,
);
router.delete(
    "/me",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.DELETE_PROFILE),
    userController.deleteMe,
);
router.post(
    "/me/avatar",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.UPDATE_PROFILE),
    commonMiddleware.isFileValid(fileConstants[FileTypeEnum.AVATAR]),
    userController.uploadAvatar,
);

router.delete(
    "/me/avatar",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.UPDATE_PROFILE),
    userController.deleteAvatar,
);

router.post(
    "/managers",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.CREATE_MANAGER),
    commonMiddleware.isBodyValid(UserValidator.createManager),
    userController.createManager,
);

router.get(
    "/:id",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.READ_USERS),
    commonMiddleware.isIdValid("id"),
    userController.getById,
);
router.patch(
    "/:id/status",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.UPDATE_USER_STATUS),
    commonMiddleware.isIdValid("id"),
    commonMiddleware.isBodyValid(UserValidator.changeStatus),
    userController.changeStatus,
);
router.delete(
    "/:id",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.DELETE_USER),
    commonMiddleware.isIdValid("id"),
    userController.deleteById,
);

export const userRouter = router;
