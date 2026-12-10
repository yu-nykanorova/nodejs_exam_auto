import { model, Schema } from "mongoose";

import { AccountTypeEnum } from "../enums/account-type.enum.js";
import { UserRoleEnum } from "../enums/user-role.enum.js";
import { UserStatusEnum } from "../enums/user-status.enum.js";
import { IUser } from "../interfaces/user.interface.js";

const userSchema = new Schema(
    {
        email: { type: String, required: true, unique: true },
        password: { type: String, default: undefined },
        role: {
            enum: UserRoleEnum,
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: UserStatusEnum,
            required: true,
            default: UserStatusEnum.ACTIVE,
        },
        name: { type: String, required: true },
        surname: { type: String, required: true },
        age: { type: Number, required: true },
        phone: { type: String, default: "" },
        avatar: { type: String, default: "" },
        accountType: { type: String, enum: AccountTypeEnum },
        deletedAt: { type: Date, default: null },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

export const User = model<IUser>("users", userSchema);
