import { useSearchParams } from "react-router-dom";
import type { ChangeEvent } from "react";
import { FormInput } from "../ui/FormInput.tsx";

export const UsersSearch = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const search = searchParams.get("search") || "";

    const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
        const params = new URLSearchParams(searchParams);

        const value = e.target.value;

        if (value.trim()) {
            params.set("search", value);
        } else {
            params.delete("search");
        }

        params.set("page", "1");

        setSearchParams(params);
    }

    return (
        <FormInput
            placeholder="Search by name or surname..."
            value={search}
            onChange={handleSearch}
            className="w-full bg-white text-gray-700"
            minLength={1}
            maxLength={30}
        />
    );
};
