import * as Joi from "joi";

export const createBrandRequestValidator = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(20)
        .required()
        .messages({
            "string.empty": "Brand name is required",
            "string.min": "Brand name must be at least 2 characters long",
            "string.max": "Brand name must be at most 20 characters long",
            "any.required": "Brand name is required",
        }),
});