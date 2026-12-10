import { config } from "../configs/config.js";
import { emailConstants } from "../constants/email.constants.js";
import { AdvertStatusEnum } from "../enums/advert-status.enum.js";
import { StatusCodesEnum } from "../enums/status-codes.enum.js";
import { UserRoleEnum } from "../enums/user-role.enum.js";
import { ApiError } from "../errors/api.errors.js";
import {
    IAdvert,
    IAdvertResult,
    IAdvertUpdateDTO,
} from "../interfaces/advert.interface.js";
import { advertRepository } from "../repositories/advert.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { includesProfanity } from "../utils/profanity-filter.js";
import { emailService } from "./email.service.js";

class ModerationService {
    public async processModeration(
        advert: IAdvert,
        dto: IAdvertUpdateDTO,
        isAdvertCreation: boolean = false,
    ): Promise<IAdvertResult> {
        const title = dto.title ?? advert.title;
        const description = dto.description ?? advert.description;

        const checkedTitle = includesProfanity(title);
        const checkedDescription = includesProfanity(description);

        if (checkedTitle || checkedDescription) {
            if (isAdvertCreation) {
                await advertRepository.updateById(advert._id, {
                    ...dto,
                    status: AdvertStatusEnum.PENDING,
                    attemptModerate: 0,
                });

                throw new ApiError(
                    "Advert includes profanity. Please edit your advert.",
                    StatusCodesEnum.BAD_REQUEST,
                );
            }

            const attempts = advert.attemptModerate + 1;

            if (attempts >= 3) {
                await advertRepository.updateById(advert._id, {
                    ...dto,
                    status: AdvertStatusEnum.BLOCKED,
                    attemptModerate: attempts,
                });

                const managers = await userRepository.getByRole(
                    UserRoleEnum.MANAGER,
                );
                const advertOwner = await userRepository.getById(
                    advert._ownerId,
                );

                if (!advertOwner) {
                    throw new ApiError(
                        "User not found",
                        StatusCodesEnum.NOT_FOUND,
                    );
                }

                await Promise.all(
                    managers.map(async (manager) => {
                        await emailService.sendEmail(
                            manager.email,
                            emailConstants.CHECK_ADVERT,
                            {
                                sellerName: advertOwner.name,
                                advertTitle: advert.title,
                                advertDescription: advert.description,
                                advertCity: advert.city,
                                frontUrl: config.FRONT_URL,
                                advertId: advert._id,
                            },
                        );
                    }),
                );

                throw new ApiError(
                    "Advert has been blocked and sent to the manager.",
                    StatusCodesEnum.BAD_REQUEST,
                );
            }

            await advertRepository.updateById(advert._id, {
                ...dto,
                status: AdvertStatusEnum.PENDING,
                attemptModerate: attempts,
            });

            throw new ApiError(
                `Advert includes profanity. ${3 - attempts} attempts left to edit this one.`,
                StatusCodesEnum.BAD_REQUEST,
            );
        }

        const updatedAdvert = await advertRepository.updateById(advert._id, {
            ...dto,
            status: AdvertStatusEnum.ACTIVE,
            attemptModerate: 0,
        });

        if (!updatedAdvert) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        const result = await advertRepository.getById(advert._id);

        if (!result) {
            throw new ApiError("Advert not found", StatusCodesEnum.NOT_FOUND);
        }

        return result;
    }
}

export const moderationService = new ModerationService();
