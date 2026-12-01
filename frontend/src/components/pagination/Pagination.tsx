import { useSearchParams } from "react-router-dom";
import type { FC } from "react";
import { Button } from "../ui/Button.tsx";

type PaginationProps = {
    totalPages: number;
    prevPage: boolean;
    nextPage: boolean;
}

export const Pagination: FC<PaginationProps> = ({totalPages, prevPage, nextPage}) => {
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get("page")) || 1;

    const handleClickPrev = () => {
        if (!prevPage) {
            return;
        }

        const newParams = new URLSearchParams(searchParams);

        newParams.set("page", String(currentPage - 1));

        setSearchParams(newParams);
    }

    const handleClickNext = () => {
        if (!nextPage) {
            return;
        }

        const newParams = new URLSearchParams(String(searchParams));
        newParams.set("page", String(currentPage + 1));
        setSearchParams(newParams);
    }

    return (
        <div className="max-w-100 mx-auto mb-2 p-4 flex items-center justify-center gap-6 sm:my-6">
            <Button
                type="button"
                className="px-4 bg-blue-600 text-white hover:bg-blue-700 sm:py-1"
                onClick={handleClickPrev}
                disabled={!prevPage}
            >
                Prev
            </Button>
            <div>{currentPage} / {totalPages}</div>
            <Button
                className="px-4 bg-blue-600 text-white hover:bg-blue-700 sm:py-1"
                onClick={handleClickNext}
                disabled={!nextPage}
            >
                Next
            </Button>
        </div>
    );
};