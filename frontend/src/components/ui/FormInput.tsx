import type { FC, InputHTMLAttributes } from "react";

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
    error?: boolean;
}

export const FormInput: FC<FormInputProps> = ({ className = "", type = "text", error = false, ...rest }) => {
    return (
        <input
            className={`h-8 px-3 rounded-md outline-none text-sm placeholder:text-gray-400 focus:border-blue-500 sm:text-base ${error ? "border border-red-500" : "border border-gray-300"} ${className}`}
            type={type}
            {...rest}
        />
    );
};