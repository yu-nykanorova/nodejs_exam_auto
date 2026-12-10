import joi from "joi";

import { AccountTypeEnum } from "../enums/account-type.enum.js";
import { RegexEnum } from "../enums/regex.enum.js";
import { UserQueryOrderEnum } from "../enums/user-query-order.enum.js";
import { UserStatusEnum } from "../enums/user-status.enum.js";
import { queryValidator } from "./query.validator.js";

export class UserValidator {
    private static email = joi.string().email().trim();
    private static password = joi.string().regex(RegexEnum.PASSWORD);
    private static name = joi.string().regex(RegexEnum.NAME).trim();
    private static surname = joi.string().regex(RegexEnum.NAME).trim();
    private static age = joi.number().min(2).max(100);
    private static status = joi
        .string()
        .valid(...Object.values(UserStatusEnum));
    private static phone = joi.string().regex(RegexEnum.PHONE);
    private static accountType = joi
        .string()
        .valid(...Object.values(AccountTypeEnum));

    public static create = joi.object({
        email: this.email.required(),
        password: this.password.required(),
        name: this.name.required(),
        surname: this.surname.required(),
        age: this.age.required(),
        phone: this.phone,
    });

    public static createSeller = joi.object({
        email: this.email.required(),
        password: this.password.required(),
        name: this.name.required(),
        surname: this.surname.required(),
        age: this.age.required(),
        phone: this.phone.required(),
    });

    public static createManager = joi.object({
        email: this.email.required(),
        name: this.name.required(),
        surname: this.surname.required(),
        age: this.age.required(),
    });

    public static update = joi.object({
        email: this.email,
        name: this.name,
        surname: this.surname,
        age: this.age,
        avatar: joi.string(),
        phone: this.phone.allow(""),
    });

    public static login = joi.object({
        email: this.email.required(),
        password: this.password.required(),
    });

    public static sendEmail = joi.object({
        email: this.email.required(),
    });

    public static resetPassword = joi.object({
        password: this.password.required(),
        token: joi.string().required(),
    });

    public static changePassword = joi.object({
        oldPassword: this.password.required(),
        password: this.password.required(),
    });

    public static setNewPassword = joi.object({
        password: this.password.required(),
        token: joi.string().required(),
    });

    public static query = queryValidator(UserQueryOrderEnum);

    public static changeStatus = joi.object({
        status: this.status.required(),
    });

    public static updateAccountType = joi.object({
        accountType: this.accountType.required(),
    });
}
