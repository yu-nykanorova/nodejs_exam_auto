import { UploadedFile } from "express-fileupload";

import { config } from "../configs/config.js";
import { emailConstants } from "../constants/email.constants.js";
import { AccountTypeEnum } from "../enums/account-type.enum.js";
import { ActionTokenTypeEnum } from "../enums/action-token-type.enum.js";
import { AdvertStatusEnum } from "../enums/advert-status.enum.js";
import { EmailEnum } from "../enums/email.enum.js";
import { FileItemsTypeEnum } from "../enums/file-items-type.enum.js";
import { StatusCodesEnum } from "../enums/status-codes.enum.js";
import { UserRoleEnum } from "../enums/user-role.enum.js";
import { UserStatusEnum } from "../enums/user-status.enum.js";
import { ApiError } from "../errors/api.errors.js";
import { IPaginatedResponse } from "../interfaces/paginated-response.interface.js";
import { ITokenPayload } from "../interfaces/token.interface.js";
import {
    IUser,
    IUserCreateManagerDTO,
    IUserQuery,
    IUserUpdateDTO,
} from "../interfaces/user.interface.js";
import { actionTokenRepository } from "../repositories/action-token.repository.js";
import { advertRepository } from "../repositories/advert.repository.js";
import { oldHashesRepository } from "../repositories/old-hashes.repository.js";
import { tokenRepository } from "../repositories/token.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { emailService } from "./email.service.js";
import { imagesStorageService } from "./images-storage.service.js";
import { tokenService } from "./token.service.js";

class UserService {
    public async getAllUsers(
        query: IUserQuery,
    ): Promise<IPaginatedResponse<IUser>> {
        const dataFromDB = await userRepository.getAllUsers(query);

        const data: IUser[] = dataFromDB.data;
        const totalItems = dataFromDB.totalItems;
        const pageSize = Number(query.pageSize) || 10;
        const page = Number(query.page) || 1;
        const totalPages = Math.ceil(totalItems / pageSize);

        return {
            totalItems,
            totalPages,
            prevPage: page > 1,
            nextPage: page < totalPages,
            data,
        };
    }

    public async getById(userId: string): Promise<IUser> {
        const user = await userRepository.getById(userId);

        if (!user) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        return user;
    }

    public async updateById(
        payload: ITokenPayload,
        dto: IUserUpdateDTO,
    ): Promise<IUser> {
        const user = await userRepository.getById(payload.userId);

        if (!user || user.status === UserStatusEnum.DELETED) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        if (payload.role === UserRoleEnum.SELLER && dto.phone === "") {
            throw new ApiError(
                "Phone is required",
                StatusCodesEnum.BAD_REQUEST,
            );
        }

        if (dto.email && dto.email !== user.email) {
            await this.isEmailUnique(dto.email);
        }

        const updatedUser = await userRepository.updateById(
            payload.userId,
            dto,
        );

        if (!updatedUser) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        return updatedUser;
    }

    public async updateAccountType(
        userId: string,
        accountType: AccountTypeEnum,
    ): Promise<IUser> {
        const user = await userRepository.getById(userId);

        if (!user || user.status === UserStatusEnum.DELETED) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        if (user.accountType === accountType) {
            throw new ApiError(
                "You already has this account type",
                StatusCodesEnum.BAD_REQUEST,
            );
        }

        const updatedUser = await userRepository.updateById(userId, {
            accountType,
        });

        if (!updatedUser) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        return updatedUser;
    }

    public async uploadAvatar(
        userId: string,
        file: UploadedFile,
    ): Promise<IUser> {
        const user = await userRepository.getById(userId);

        if (!user) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        const avatar = await imagesStorageService.uploadFile(
            file,
            FileItemsTypeEnum.USERS,
            user._id,
        );

        const updatedUser = await userRepository.updateById(user._id, {
            avatar,
        });
        if (user.avatar) {
            await imagesStorageService.deleteFile(user.avatar);
        }

        if (!updatedUser) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        return updatedUser;
    }

    public async deleteAvatar(userId: string): Promise<void> {
        const user = await userRepository.getById(userId);

        if (!user) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        if (!user.avatar) {
            throw new ApiError("Avatar not found", StatusCodesEnum.NOT_FOUND);
        }

        await imagesStorageService.deleteFile(user.avatar);

        await userRepository.deleteField(user._id, "avatar");
    }

    public async createManager(
        manager: IUserCreateManagerDTO,
    ): Promise<{ newManager: IUser }> {
        await userService.isEmailUnique(manager.email);
        const newManager = await userRepository.create({
            ...manager,
            role: UserRoleEnum.MANAGER,
            status: UserStatusEnum.ACTIVE,
        });

        const actionToken = tokenService.generateActionToken(
            {
                userId: newManager._id,
                role: newManager.role,
            },
            ActionTokenTypeEnum.CREATE_PASSWORD,
        );

        await actionTokenRepository.create({
            token: actionToken,
            type: ActionTokenTypeEnum.CREATE_PASSWORD,
            _userId: newManager._id,
        });

        await emailService.sendEmail(
            newManager.email,
            emailConstants[EmailEnum.WELCOME_MANAGER],
            {
                name: newManager.name,
                email: newManager.email,
                actionToken,
                frontUrl: config.FRONT_URL,
            },
        );

        return { newManager };
    }

    public async changeStatus(
        userId: string,
        status: UserStatusEnum,
    ): Promise<IUser> {
        const user = await userRepository.getById(userId);

        if (!user) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        const updatedUser = await userRepository.updateById(userId, { status });

        if (!updatedUser) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        return updatedUser;
    }

    public async deleteById(userId: string): Promise<IUser | null> {
        const user = await userRepository.getById(userId);

        if (!user) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        if (user.status === UserStatusEnum.DELETED) {
            throw new ApiError(
                "User was already deleted",
                StatusCodesEnum.BAD_REQUEST,
            );
        }

        await tokenRepository.deleteAllByParams({ _userId: userId });

        await actionTokenRepository.deleteActionToken({ _userId: userId });

        await oldHashesRepository.deleteManyByParams({ _userId: userId });

        await advertRepository.updateStatusByUserId(
            userId,
            AdvertStatusEnum.DELETED,
        );

        return await userRepository.updateById(userId, {
            status: UserStatusEnum.DELETED,
            deletedAt: new Date(),
        });
    }

    public async cleanUsersArchiveByDate(date: Date): Promise<number> {
        const users = await userRepository.getDeletedBeforeDate(date);

        for (const user of users) {
            await advertRepository.deleteAdvertsByUserId(user._id);
        }

        const userIds = users.map((user) => user._id);

        return await userRepository.deleteUsersById(userIds);
    }

    public async isEmailUnique(email: string): Promise<void> {
        const user = await userRepository.getByEmail(email);

        if (user) {
            throw new ApiError(
                "A user with this email already exists",
                StatusCodesEnum.CONFLICT,
            );
        }
    }
}

export const userService = new UserService();
