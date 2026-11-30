import { useCallback, useEffect } from "react";
import { useAppDispatch } from "../store/hooks/useAppDispatch.tsx";
import type { IAdvertCreate } from "../interfaces/IAdvert.ts";
import { modelSliceActions } from "../store/slices/modelSlice.ts";
import { advertSliceActions } from "../store/slices/advertSlice.ts";
import { useAppSelector } from "../store/hooks/useAppSelector.tsx";
import { brandSliceActions } from "../store/slices/brandSlice.ts";
import { CreateAdvertForm } from "../components/forms/CreateAdvertForm.tsx";
import { Link, useNavigate } from "react-router-dom";
import { sellerAccountTypes } from "../constants/accountTypes.ts";

export const CreateAdvertPage = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { user } = useAppSelector(({ authSlice }) => authSlice);

    const {
        createAdvertLoading,
        error: createAdvertError,
    } = useAppSelector(({ advertSlice }) => advertSlice);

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

    useEffect(() => {
        dispatch(brandSliceActions.loadBrands());
    }, [dispatch]);

    const loadBrandModels = useCallback(
        (brandId: string) => {
            if (brandId) {
                dispatch(modelSliceActions.loadModels(brandId));
            } else {
                dispatch(modelSliceActions.clearModels());
            }
        }, [dispatch],
    );

    const handleCreateAdvert = async (
        data: IAdvertCreate,
    ) => {
        try {
            await dispatch(
                advertSliceActions.createAdvert(data),
            ).unwrap();
            navigate("/my-adverts");
        } catch (error) {
            console.error(error);
        }
    };

    if (user?.accountType !== sellerAccountTypes.PREMIUM) {
        return (
          <div className="mt-10 text-center">
              <p>Want to create one more advert?</p>
              <p>
                  Upgrade your account to <span className="text-yellow-700 font-medium">PREMIUM</span>
              </p>
              {" "}
              <Link to="/profile" className="text-blue-600 font-medium hover:underline">HERE</Link>
          </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-128px)] flex items-center justify-center p-4">
            <CreateAdvertForm
                createAdvertLoading={createAdvertLoading}
                createAdvertError={createAdvertError}
                brands={brands}
                brandsError={brandsError}
                models={models}
                modelsError={modelsError}
                onSubmit={handleCreateAdvert}
                onBrandChange={loadBrandModels}
            />
        </div>
    );
};