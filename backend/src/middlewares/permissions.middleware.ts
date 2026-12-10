import { NextFunction, Request, Response } from "express";

import { PermissionsEnum } from "../enums/permissions.enum.js";
import { StatusCodesEnum } from "../enums/status-codes.enum.js";
import { ApiError } from "../errors/api.errors.js";
import { ITokenPayload } from "../interfaces/token.interface.js";
import { rolePermissions } from "../permissions/role-permissions.js";

class PermissionsMiddleware {
    public checkPermission(permission: PermissionsEnum) {
        return (req: Request, res: Response, next: NextFunction) => {
            try {
                const { role } = res.locals.tokenPayload as ITokenPayload;

                const permissions = rolePermissions[role];

                if (!permissions.includes(permission)) {
                    throw new ApiError(
                        "Access denied",
                        StatusCodesEnum.FORBIDDEN,
                    );
                }

                next();
            } catch (e) {
                next(e);
            }
        };
    }
}

export const permissionsMiddleware = new PermissionsMiddleware();
