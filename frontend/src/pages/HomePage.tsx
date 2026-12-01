import { AdvertsList } from "../components/adverts/AdvertsList.tsx";
import { advertSliceActions } from "../store/slices/advertSlice.ts";
import { useAppDispatch } from "../store/hooks/useAppDispatch.tsx";
import { useAppSelector } from "../store/hooks/useAppSelector.tsx";
import { useEffect } from "react";
import { Loader } from "../components/ui/Loader.tsx";
import { Pagination } from "../components/pagination/Pagination.tsx";
import { useSearchParams } from "react-router-dom";
import { FiltersPanel } from "../components/adverts/FiltersPanel.tsx";
import { brandSliceActions } from "../store/slices/brandSlice.ts";
import { modelSliceActions } from "../store/slices/modelSlice.ts";
import { buildAdvertsQuery } from "../utils/buildAdvertsQuery.ts";

export const HomePage = () => {
    const dispatch = useAppDispatch();
    const [searchParams, setSearchParams] = useSearchParams({ page: "1" });

    const {
        adverts,
        advertsListLoading: loadingAdverts,
        error: errorAdverts,
        totalPages,
        prevPage,
        nextPage
    } = useAppSelector(
        ({ advertSlice }) => advertSlice,
    );

    const {
        brands,
        error: brandsError,
    } = useAppSelector(
        ({ brandSlice }) => brandSlice,
    );

    const {
        models,
        error: modelsError,
    } = useAppSelector(
        ({ modelSlice }) => modelSlice,
    );

    const page =
        Number(searchParams.get("page")) || 1;

    const pageSize =
        Number(searchParams.get("pageSize")) || 10;

    useEffect(() => {
        dispatch(
            advertSliceActions.loadAdverts({
                ...buildAdvertsQuery(searchParams),
                page,
                pageSize,
            }),
        );
    }, [dispatch, page, pageSize, searchParams]);

    useEffect(() => {
        dispatch(
            brandSliceActions.loadBrands(),
        );
        dispatch(
            modelSliceActions.loadModels(),
        );
    }, [dispatch]);

    if (loadingAdverts) {
        return <Loader />;
    }

    if (errorAdverts) {
        return (
            <div className="p-6 text-center text-red-600">
                {errorAdverts}
            </div>
        );
    }

    const handleResetFilters = () => {
        setSearchParams({
            page: "1",
        })
    }

    return (
        <div className="mx-auto max-w-7xl">
            <div className="px-6 pt-4">
                <h1 className="text-2xl font-bold sm:text-3xl">
                    AutoDeal
                </h1>

                <p className="mt-2 text-sm text-yellow-600 font-semibold sm:text-lg">
                    Find your next car
                </p>
            </div>

            <FiltersPanel
                brands = {brands}
                brandsError = {brandsError}
                models = {models}
                modelsError = {modelsError}
                onResetFilters={handleResetFilters}
            />

            {adverts.length ? (
                <AdvertsList adverts={adverts} />
            ) : (
                <p className="p-6 text-gray-500">
                    No adverts found.
                </p>
            )}

            <Pagination totalPages={totalPages} prevPage={prevPage} nextPage={nextPage}/>
        </div>
    );
};
