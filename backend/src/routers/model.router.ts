import { Router } from "express";

import { modelController } from "../controllers/model.controller.js";
import { PermissionsEnum } from "../enums/permissions.enum.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { commonMiddleware } from "../middlewares/common.middleware.js";
import { permissionsMiddleware } from "../middlewares/permissions.middleware.js";
import { ModelValidator } from "../validators/model.validator.js";

const router = Router();

router.get("/", modelController.getAllModels);

router.post(
    "/",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.CREATE_MODEL),
    commonMiddleware.isBodyValid(ModelValidator.createModel),
    modelController.createModel,
);

router.get(
    "/requests",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.READ_MODEL_REQUESTS),
    modelController.getModelRequests,
);

router.post(
    "/requests",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.SEND_MODEL_REQUEST),
    commonMiddleware.isBodyValid(ModelValidator.createModelRequest),
    modelController.createModelRequest,
);

router.get(
    "/requests/:id",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.READ_MODEL_REQUESTS),
    commonMiddleware.isIdValid("id"),
    modelController.getModelRequestById,
);

router.patch(
    "/requests/:id",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(
        PermissionsEnum.UPDATE_MODEL_REQUEST_STATUS,
    ),
    commonMiddleware.isIdValid("id"),
    commonMiddleware.isBodyValid(ModelValidator.updateModelRequestStatus),
    modelController.updateModelRequestStatus,
);

export const modelRouter = router;
