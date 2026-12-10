import { model, Schema } from "mongoose";

import { AdvertStatusEnum } from "../enums/advert-status.enum.js";
import { CurrencyEnum } from "../enums/currency.enum.js";
import { IAdvert } from "../interfaces/advert.interface.js";
import { Brand } from "./brand.model.js";
import { Model } from "./model.model.js";
import { User } from "./user.model.js";

const advertSchema = new Schema(
    {
        title: { type: String, required: true },
        brandId: { type: Schema.Types.ObjectId, ref: Brand, required: true },
        modelId: { type: Schema.Types.ObjectId, ref: Model, required: true },
        year: { type: Number, required: true },
        city: { type: String, required: true },
        region: { type: String, required: true },
        description: { type: String, required: true },
        photo: { type: String, default: "" },
        initialPrice: { type: Number, required: true },
        initialCurrency: { type: String, enum: CurrencyEnum, required: true },
        priceUAH: { type: Number, required: true },
        priceUSD: { type: Number, required: true },
        priceEUR: { type: Number, required: true },
        exchangeRate: {
            USD: { type: Number, required: true },
            EUR: { type: Number, required: true },
            date: { type: Date, required: true },
        },
        status: {
            type: String,
            enum: AdvertStatusEnum,
            required: true,
        },
        _ownerId: { type: Schema.Types.ObjectId, required: true, ref: User },
        attemptModerate: { type: Number, default: 0 },
        deletedAt: { type: Date, default: null },
    },
    {
        timestamps: true,
        versionKey: false,
    },
);

export const Advert = model<IAdvert>("adverts", advertSchema);
