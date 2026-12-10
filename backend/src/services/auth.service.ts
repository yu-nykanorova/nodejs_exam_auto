import { config } from "../configs/config.js";
import { emailConstants } from "../constants/email.constants.js";
import { AccountTypeEnum } from "../enums/account-type.enum.js";
import { ActionTokenTypeEnum } from "../enums/action-token-type.enum.js";
import { EmailEnum } from "../enums/email.enum.js";
import { StatusCodesEnum } from "../enums/status-codes.enum.js";
import { UserRoleEnum } from "../enums/user-role.enum.js";
import { UserStatusEnum } from "../enums/user-status.enum.js";
import { ApiError } from "../errors/api.errors.js";
import { IAuth } from "../interfaces/auth.interface.js";
import { ITokenPair, ITokenPayload } from "../interfaces/token.interface.js";
import {
    IChangePassword,
    IResetPassword,
    IResetPasswordSendEmail,
    ISetPassword,
    IUser,
    IUserCreateBuyerDTO,
    IUserCreateSellerDTO,
} from "../interfaces/user.interface.js";
import { actionTokenRepository } from "../repositories/action-token.repository.js";
import { oldHashesRepository } from "../repositories/old-hashes.repository.js";
import { tokenRepository } from "../repositories/token.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { emailService } from "./email.service.js";
import { passwordService } from "./password.service.js";
import { tokenService } from "./token.service.js";
import { userService } from "./user.service.js";

class AuthService {
    public async signUp(
        user: IUserCreateSellerDTO | IUserCreateBuyerDTO,
        role: UserRoleEnum,
    ): Promise<{ user: IUser; tokens: ITokenPair }> {
        await userService.isEmailUnique(user.email);
        const password = await passwordService.hashPassword(user.password);
        const accountType =
            role === UserRoleEnum.SELLER ? AccountTypeEnum.BASIC : undefined;
        const newUser = await userRepository.create({
            ...user,
            password,
            accountType,
            role,
            status: UserStatusEnum.ACTIVE,
        });
        const tokens = tokenService.generateTokens({
            userId: newUser._id,
            role: newUser.role,
        });
        await tokenRepository.create({ ...tokens, _userId: newUser._id });

        await emailService.sendEmail(
            newUser.email,
            emailConstants[EmailEnum.WELCOME],
            { name: newUser.name },
        );
        return { user: newUser, tokens };
    }

    public async login(
        dto: IAuth,
    ): Promise<{ user: IUser; tokens: ITokenPair }> {
        const user = await userRepository.getByEmail(dto.email);

        if (!user || user.status === UserStatusEnum.DELETED) {
            throw new ApiError(
                "Email or password invalid",
                StatusCodesEnum.UNAUTHORIZED,
            );
        }

        const isValidPassword = await passwordService.comparePassword(
            dto.password,
            user.password,
        );

        if (!isValidPassword) {
            throw new ApiError(
                "Email or password invalid",
                StatusCodesEnum.UNAUTHORIZED,
            );
        }

        const tokens = tokenService.generateTokens({
            userId: user._id,
            role: user.role,
        });

        await tokenRepository.create({ ...tokens, _userId: user._id });

        return { user, tokens };
    }

    public async refresh(
        refreshToken: string,
        payload: ITokenPayload,
    ): Promise<ITokenPair> {
        await tokenRepository.deleteTokenPair(refreshToken);

        const tokens = tokenService.generateTokens({
            userId: payload.userId,
            role: payload.role,
        });

        await tokenRepository.create({ ...tokens, _userId: payload.userId });

        return tokens;
    }

    public async forgotPasswordSendEmail(
        dto: IResetPasswordSendEmail,
    ): Promise<void> {
        const user = await userRepository.getByEmail(dto.email);

        if (!user || user.status === UserStatusEnum.DELETED) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        const actionToken = tokenService.generateActionToken(
            { userId: user._id, role: user.role },
            ActionTokenTypeEnum.FORGOT_PASSWORD,
        );

        await actionTokenRepository.create({
            token: actionToken,
            type: ActionTokenTypeEnum.FORGOT_PASSWORD,
            _userId: user._id,
        });

        await emailService.sendEmail(
            user.email,
            emailConstants[EmailEnum.FORGOT_PASSWORD],
            { actionToken, frontUrl: config.FRONT_URL },
        );
    }

    public async forgotPasswordChange(
        dto: IResetPassword,
        payload: ITokenPayload,
        actionToken: ActionTokenTypeEnum.FORGOT_PASSWORD,
    ): Promise<IUser> {
        const user = await userRepository.getById(payload.userId);

        if (!user || user.status === UserStatusEnum.DELETED) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        await this.checkPasswordsEquality(dto.password, payload.userId);

        const newPassword = await passwordService.hashPassword(dto.password);

        const updatedUser = await userRepository.updateById(payload.userId, {
            password: newPassword,
        });

        if (!updatedUser) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        await oldHashesRepository.create({
            _userId: payload.userId,
            hash: user.password,
        });

        await actionTokenRepository.deleteActionToken({
            token: actionToken,
        });

        return updatedUser;
    }

    public async changePassword(
        dto: IChangePassword,
        payload: ITokenPayload,
    ): Promise<void> {
        const user = await userRepository.getById(payload.userId);

        if (!user || user.status === UserStatusEnum.DELETED) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        const isPasswordCorrect = await passwordService.comparePassword(
            dto.oldPassword,
            user.password,
        );

        if (!isPasswordCorrect) {
            throw new ApiError(
                "Wrong previous password",
                StatusCodesEnum.UNAUTHORIZED,
            );
        }

        await this.checkPasswordsEquality(dto.password, payload.userId);

        const newPassword = await passwordService.hashPassword(dto.password);

        await userRepository.updateById(payload.userId, {
            password: newPassword,
        });

        await oldHashesRepository.create({
            _userId: payload.userId,
            hash: user.password,
        });

        await tokenRepository.deleteAllByParams({ _userId: payload.userId });
    }

    public async setPassword(
        dto: ISetPassword,
        payload: ITokenPayload,
        actionToken: ActionTokenTypeEnum.CREATE_PASSWORD,
    ): Promise<void> {
        const user = await userRepository.getById(payload.userId);

        if (!user || user.status === UserStatusEnum.DELETED) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        const password = await passwordService.hashPassword(dto.password);

        await userRepository.updateById(payload.userId, { password });

        await actionTokenRepository.deleteActionToken({
            token: actionToken,
        });
    }

    public async logout(refreshToken: string): Promise<void> {
        await tokenRepository.deleteTokenPair(refreshToken);
    }

    private async checkPasswordsEquality(
        newPassword: string,
        userId: string,
    ): Promise<void> {
        const user = await userRepository.getById(userId);

        if (!user || user.status === UserStatusEnum.DELETED) {
            throw new ApiError("User not found", StatusCodesEnum.NOT_FOUND);
        }

        const isCurrentPassword = await passwordService.comparePassword(
            newPassword,
            user.password,
        );

        if (isCurrentPassword) {
            throw new ApiError(
                "New password must differ from the previous one",
                StatusCodesEnum.BAD_REQUEST,
            );
        }

        const oldHashes = await oldHashesRepository.findByParams({
            _userId: userId,
        });

        if (oldHashes) {
            for (const oldHash of oldHashes) {
                const isPasswordEqual = await passwordService.comparePassword(
                    newPassword,
                    oldHash.hash,
                );

                if (isPasswordEqual) {
                    throw new ApiError(
                        "New password must differ from the previous one",
                        StatusCodesEnum.BAD_REQUEST,
                    );
                }
            }
        }
    }
}

export const authService = new AuthService();
