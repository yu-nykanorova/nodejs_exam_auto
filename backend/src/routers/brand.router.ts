import { Router } from "express";

import { brandController } from "../controllers/brand.controller.js";
import { PermissionsEnum } from "../enums/permissions.enum.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { commonMiddleware } from "../middlewares/common.middleware.js";
import { permissionsMiddleware } from "../middlewares/permissions.middleware.js";
import { BrandValidator } from "../validators/brand.validator.js";

const router = Router();

router.get("/", brandController.getAllBrands);

router.post(
    "/",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.CREATE_BRAND),
    commonMiddleware.isBodyValid(BrandValidator.create),
    brandController.createBrand,
);

router.get(
    "/requests",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.READ_BRAND_REQUESTS),
    brandController.getBrandRequests,
);

router.post(
    "/requests",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.SEND_BRAND_REQUEST),
    commonMiddleware.isBodyValid(BrandValidator.create),
    brandController.createBrandRequest,
);

router.get(
    "/requests/:id",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(PermissionsEnum.READ_BRAND_REQUESTS),
    commonMiddleware.isIdValid("id"),
    brandController.getBrandRequestById,
);

router.patch(
    "/requests/:id",
    authMiddleware.checkAccessToken,
    permissionsMiddleware.checkPermission(
        PermissionsEnum.UPDATE_BRAND_REQUEST_STATUS,
    ),
    commonMiddleware.isIdValid("id"),
    commonMiddleware.isBodyValid(BrandValidator.updateBrandRequestStatus),
    brandController.updateBrandRequestStatus,
);

export const brandRouter = router;
