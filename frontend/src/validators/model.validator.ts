import * as Joi from "joi";

export const createModelRequestValidator = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(20)
        .required()
        .messages({
            "string.empty": "Model name is required",
            "string.min": "Model name must be at least 2 characters long",
            "string.max": "Model name must be at most 20 characters long",
            "any.required": "Model name is required",
        }),
    brandId: Joi.string()
        .trim()
        .required()
        .messages({
            "string.empty": "Brand is required",
            "any.required": "Brand is required",
        })
});