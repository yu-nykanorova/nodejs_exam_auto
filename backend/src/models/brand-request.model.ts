import { model, Schema } from "mongoose";

import { BrandRequestStatusEnum } from "../enums/brand-request-status.enum.js";
import { IBrandRequest } from "../interfaces/brand.interface.js";
import { User } from "./user.model.js";

const brandRequestSchema = new Schema(
    {
        name: { type: String, required: true },
        status: {
            type: String,
            enum: BrandRequestStatusEnum,
            required: true,
        },
        _ownerId: { type: Schema.Types.ObjectId, required: true, ref: User },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

export const BrandRequest = model<IBrandRequest>(
    "brand-requests",
    brandRequestSchema,
);
