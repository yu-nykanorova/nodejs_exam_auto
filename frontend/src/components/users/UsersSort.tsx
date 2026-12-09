import { usersSortOrder } from "../../constants/usersSortOrder.ts";
import { useSearchParams } from "react-router-dom";
import type { ChangeEvent } from "react";

const sortOptions = [
    {value: `-${usersSortOrder.CREATED_AT}`, label: "Newest first"},
    {value: usersSortOrder.CREATED_AT, label: "Oldest first"},
    {value: usersSortOrder.SURNAME, label: "Surname (A-Z)"},
    {value: `-${usersSortOrder.SURNAME}`, label: "Surname (Z-A)"},
    {value: `-${usersSortOrder.AGE}`, label: "Elder first"},
    {value: usersSortOrder.AGE, label: "Younger first"},
];

export type UsersSortOrder = typeof sortOptions[number]["value"];

export const UsersSort = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const param = searchParams.get("order");

    const sortOrder: UsersSortOrder = sortOptions.some(
        (option) => option.value === param,
    ) ? (param as UsersSortOrder) : `-${usersSortOrder.CREATED_AT}`;

    const handleSort = (e: ChangeEvent<HTMLSelectElement>) => {
        const params = new URLSearchParams(searchParams);

        params.set("order", e.target.value);
        params.set("page", "1");

        setSearchParams(params);
    }

    return (
        <select
            className="h-8 px-3 text-sm border border-gray-300 rounded-md bg-white outline-none focus:border-blue-500 sm:text-base"
            value={sortOrder}
            onChange={handleSort}
        >
            {sortOptions.map((option) => (
                <option
                    key={option.value}
                    value={option.value}
                >
                    {option.label}
                </option>
            ))}
        </select>
    );
};
