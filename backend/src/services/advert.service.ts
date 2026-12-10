import { UploadedFile } from "express-fileupload";

import { AccountTypeEnum } from "../enums/account-type.enum.js";
import { AdvertStatusEnum } from "../enums/advert-status.enum.js";
import { FileItemsTypeEnum } from "../enums/file-items-type.enum.js";
import { StatusCodesEnum } from "../enums/status-codes.enum.js";
import { UserRoleEnum } from "../enums/user-role.enum.js";
import { ApiError } from "../errors/api.errors.js";
import {
    IAdvert,
    IAdvertCreateDTO,
    IAdvertQuery,
    IAdvertResult,
    IAdvertUpdateDTO,
} from "../interfaces/advert.interface.js";
import { IAggregatedResponse } from "../interfaces/aggregated-response.interface.js";
import { IPaginatedResponse } from "../interfaces/paginated-response.interface.js";
import { ITokenPayload } from "../interfaces/token.interface.js";
import { advertRepository } from "../repositories/advert.repository.js";
import { advertStatisticsRepository } from "../repositories/advert-statistics.repository.js";
import { modelRepository } from "../repositories/model.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { advertStatisticsService } from "./advert-statistics.service.js";
import { currencyService } from "./currency.service.js";
import { imagesStorageService } from "./images-storage.service.js";
import { moderationService } from "./moderation.service.js";

class AdvertService {
    public async getAllAdverts(
        query: IAdvertQuery,
        payload?: ITokenPayload,
    ): Promise<IPaginatedResponse<IAdvertResult>> {
        const onlyActive =
            !payload ||
            (payload.role !== UserRoleEnum.ADMIN &&
                payload.role !== UserRoleEnum.MANAGER);

        const dataFromDB = await advertRepository.getAllAdverts(
            query,
            onlyActive,
        );

        return this.buildPaginatedResponse(dataFromDB, query);
    }

    public async getUserAdverts(
        userId: string,
        query: IAdvertQuery,
    ): Promise<IPaginatedResponse<IAdvertResult>> {
        const dataFromDB = await advertRepository.getUserAdverts(userId, query);

        return this.buildPaginatedResponse(dataFromDB, query);
    }

    public async createAdvert(
        dto: IAdvertCreateDTO,
        ownerId: string,
    ): Promise<IAdvertResult> {
        await this.checkAdvertsCount(ownerId);

        await this.checkIsModelExists(dto);

        const rates = await currencyService.getExchangeRates();

        const prices = await currencyService.calculatePrices(
            dto.initialPrice,
            dto.initialCurrency,
            rates,
        );

        const newAdvert = await advertRepository.createAdvert({
            ...dto,
            priceUAH: prices.priceUAH,
            priceUSD: prices.priceUSD,
            priceEUR: prices.priceEUR,
            exchangeRate: prices.exchangeRate,
            _ownerId: ownerId,
            status: AdvertStatusEnum.PENDING,
        });

        return await moderationService.processModeration(newAdvert, dto, true);
    }

    public async getById(
        advertId: string,
        payload?: ITokenPayload,
    ): Promise<IAdvertResult> {
        const advert = await advertRepository.getById(advertId);

        if (!advert) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        const isModerator =
            payload &&
            (payload.role === UserRoleEnum.ADMIN ||
                payload.role === UserRoleEnum.MANAGER);

        const isOwner =
            payload?.userId && advert._ownerId.toString() === payload.userId;

        if (
            advert.status !== AdvertStatusEnum.ACTIVE &&
            !isModerator &&
            !isOwner
        ) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        return advert;
    }

    public async updateAdvert(
        advertId: string,
        payload: ITokenPayload,
        dto: IAdvertUpdateDTO,
    ): Promise<IAdvertResult> {
        const advert = await advertRepository.getById(advertId);

        if (
            !advert ||
            advert.status === AdvertStatusEnum.DELETED ||
            advert.status === AdvertStatusEnum.BLOCKED
        ) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        this.checkIsOwner(advert, payload);

        const updatedDTO = await this.checkPriceChanged(dto, advert);

        return await moderationService.processModeration(advert, updatedDTO);
    }

    public async refreshAllAdvertsPrices(): Promise<void> {
        const rates = await currencyService.getExchangeRates();

        const adverts = await advertRepository.getAllAdverts({}, false);

        await Promise.all(
            adverts.data.map(async (advert): Promise<void> => {
                const pricesAndRates = await currencyService.calculatePrices(
                    advert.initialPrice,
                    advert.initialCurrency,
                    rates,
                );

                await advertRepository.refreshAdvertPrices(
                    advert._id,
                    pricesAndRates,
                );
            }),
        );
    }

    public async uploadPhoto(
        advertId: string,
        payload: ITokenPayload,
        file: UploadedFile,
    ): Promise<IAdvertResult> {
        const advert = await advertRepository.getById(advertId);

        if (
            !advert ||
            advert.status === AdvertStatusEnum.DELETED ||
            advert.status === AdvertStatusEnum.BLOCKED
        ) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        this.checkIsOwner(advert, payload);

        const photo = await imagesStorageService.uploadFile(
            file,
            FileItemsTypeEnum.ADVERTS,
            advert._id,
        );

        const updatedAdvert = await advertRepository.updateById(advert._id, {
            photo,
        });
        if (advert.photo) {
            await imagesStorageService.deleteFile(advert.photo);
        }

        if (!updatedAdvert) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        const result = await advertRepository.getById(advertId);

        if (!result) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        return result;
    }

    public async deletePhoto(
        advertId: string,
        payload: ITokenPayload,
    ): Promise<void> {
        const advert = await advertRepository.getById(advertId);

        if (
            !advert ||
            advert.status === AdvertStatusEnum.DELETED ||
            advert.status === AdvertStatusEnum.BLOCKED
        ) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        this.checkIsOwner(advert, payload);

        if (!advert.photo) {
            throw new ApiError("Photo not found", StatusCodesEnum.NOT_FOUND);
        }

        await imagesStorageService.deleteFile(advert.photo);

        await advertRepository.deleteField(advert._id, "photo");
    }

    public async changeStatus(
        advertId: string,
        status: AdvertStatusEnum,
    ): Promise<IAdvertResult> {
        const advert = await advertRepository.getById(advertId);

        if (!advert) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        const updatedAdvert = await advertRepository.updateById(advertId, {
            status,
        });
        if (!updatedAdvert) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        const result = await advertRepository.getById(advertId);

        if (!result) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        return result;
    }

    public async saveAdvertView(
        advertId: string,
        payload?: ITokenPayload,
    ): Promise<void> {
        const advert = await this.getById(advertId, payload);

        const isOwner =
            payload?.userId && advert._ownerId.toString() === payload.userId;

        if (
            (!payload?.userId || !isOwner) &&
            advert.status === AdvertStatusEnum.ACTIVE
        ) {
            await advertStatisticsService.incrementAdvertViews(advertId);
        }
    }

    public async deleteAdvert(
        advertId: string,
        payload: ITokenPayload,
    ): Promise<void> {
        const advert = await advertRepository.getById(advertId);

        if (!advert) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        if (advert.status === AdvertStatusEnum.DELETED) {
            throw new ApiError(
                "Advert was deleted",
                StatusCodesEnum.BAD_REQUEST,
            );
        }

        const isModerator =
            payload.role === UserRoleEnum.ADMIN ||
            payload.role === UserRoleEnum.MANAGER;

        const isOwner = advert._ownerId.toString() === payload.userId;

        if (!isOwner && !isModerator) {
            throw new ApiError(
                "You can delete only your own adverts",
                StatusCodesEnum.FORBIDDEN,
            );
        }

        await advertStatisticsRepository.deleteAdvertViews(advertId);

        await advertRepository.updateById(advertId, {
            status: AdvertStatusEnum.DELETED,
            deletedAt: new Date(),
        });
    }

    private checkIsOwner(advert: IAdvert, payload: ITokenPayload): void {
        if (advert._ownerId.toString() !== payload.userId) {
            throw new ApiError(
                "You can update only your own adverts",
                StatusCodesEnum.FORBIDDEN,
            );
        }
    }

    private async checkIsModelExists(dto: IAdvertCreateDTO): Promise<void> {
        const model = await modelRepository.getModelById(dto.modelId);

        if (!model) {
            throw new ApiError("Model not found", StatusCodesEnum.NOT_FOUND);
        }

        if (model.brandId.toString() !== dto.brandId) {
            throw new ApiError(
                "Model does not belong to the selected brand",
                StatusCodesEnum.BAD_REQUEST,
            );
        }
    }

    private buildPaginatedResponse(
        dataToPaginate: IAggregatedResponse<IAdvertResult>,
        query: IAdvertQuery,
    ): IPaginatedResponse<IAdvertResult> {
        const data: IAdvertResult[] = dataToPaginate.data;
        const totalItems = Number(dataToPaginate.totalItems);
        const pageSize = Number(query.pageSize) || 10;
        const page = Number(query.page) || 1;
        const totalPages = Math.ceil(totalItems / pageSize);

        return {
            totalItems,
            totalPages,
            prevPage: page > 1 && page <= totalPages,
            nextPage: page < totalPages,
            data,
        };
    }

    private async checkAdvertsCount(ownerId: string): Promise<void> {
        const owner = await userRepository.getById(ownerId);

        if (!owner) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        if (owner.accountType === AccountTypeEnum.BASIC) {
            const ownerAdvertsCount =
                await advertRepository.countUserPublishedAdverts(ownerId);

            if (ownerAdvertsCount >= 1) {
                throw new ApiError(
                    "Basic account allows only one active advert. Upgrade your account to Premium to create more adverts",
                    StatusCodesEnum.FORBIDDEN,
                );
            }
        }
    }

    private async checkPriceChanged(
        dto: IAdvertUpdateDTO,
        advert: IAdvert,
    ): Promise<IAdvertUpdateDTO> {
        const priceChanged =
            dto.initialPrice !== undefined &&
            dto.initialPrice !== advert.initialPrice;

        const currencyChanged =
            dto.initialCurrency !== undefined &&
            dto.initialCurrency !== advert.initialCurrency;

        if (priceChanged || currencyChanged) {
            const initialPrice = dto.initialPrice ?? advert.initialPrice;
            const initialCurrency =
                dto.initialCurrency ?? advert.initialCurrency;

            const rates = await currencyService.getExchangeRates();
            const prices = await currencyService.calculatePrices(
                initialPrice,
                initialCurrency,
                rates,
            );
            return {
                ...dto,
                ...prices,
            };
        }

        return { ...dto };
    }
}

export const advertService = new AdvertService();
