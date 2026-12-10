import { model, Schema } from "mongoose";

import { ActionTokenTypeEnum } from "../enums/action-token-type.enum.js";
import { IActionToken } from "../interfaces/action-token.interface.js";
import { User } from "./user.model.js";

const actionTokenSchema = new Schema(
    {
        token: { type: String, required: true },
        type: { type: String, required: true, enum: ActionTokenTypeEnum },
        _userId: { type: Schema.Types.ObjectId, required: true, ref: User },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

export const ActionToken = model<IActionToken>(
    "action-tokens",
    actionTokenSchema,
);
