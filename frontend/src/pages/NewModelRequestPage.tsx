import { useAppSelector } from "../store/hooks/useAppSelector.tsx";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../store/hooks/useAppDispatch.tsx";
import { useEffect } from "react";
import { brandSliceActions } from "../store/slices/brandSlice.ts";
import type { IModelCreateRequest } from "../interfaces/IModel.ts";
import { modelSliceActions } from "../store/slices/modelSlice.ts";
import { createModelRequestValidator } from "../validators/model.validator.ts";
import { joiResolver } from "@hookform/resolvers/joi";
import { useForm } from "react-hook-form";
import { Form } from "../components/ui/Form.tsx";
import { FormInputLabel } from "../components/ui/FormInputLabel.tsx";
import { FormSelect } from "../components/ui/FormSelect.tsx";
import { buildOptionsFromArray } from "../utils/buildSelectOptions.ts";
import { ErrorComponent } from "../components/ui/ErrorComponent.tsx";
import { FormInput } from "../components/ui/FormInput.tsx";
import { Button } from "../components/ui/Button.tsx";

export const NewModelRequestPage = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        clearErrors,
        formState: { errors },
    } = useForm<IModelCreateRequest>({
        mode: "onSubmit",
        resolver: joiResolver(createModelRequestValidator),
    });

    const {
        brands,
        error: brandsLoadingError,
    } = useAppSelector(({ brandSlice }) => brandSlice);

    const { createModelRequestLoading, error } = useAppSelector(
        ({ modelSlice }) => modelSlice,
    );

    useEffect(() => {
        dispatch(brandSliceActions.loadBrands());
    }, [dispatch]);

    const handleCreateModelRequest = async (
        data: IModelCreateRequest,
    ) => {
        try {
            await dispatch(
                modelSliceActions.createModelRequest(data),
            ).unwrap();
            navigate("/my-adverts");
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="min-h-[calc(100vh-128px)] flex items-center justify-center p-4">
            <Form
                onSubmit={handleSubmit(handleCreateModelRequest)}
                className="w-full max-w-md p-6 gap-5 rounded-lg shadow-md"
                noValidate
            >
                <h1 className="text-2xl font-semibold text-center">
                    Request a new model
                </h1>

                <p className="text-sm text-gray-600">
                    Can't find the car model you need?
                    Submit a request and our managers will review it.
                </p>

                <div className="flex flex-col gap-1">
                    <FormInputLabel htmlFor="brandId">
                        Brand
                    </FormInputLabel>

                    <FormSelect
                        id="brandId"
                        defaultOption="Select brand"
                        optionValues={buildOptionsFromArray(brands)}
                        {...register("brandId")}
                        onBlur={() => clearErrors("brandId")}
                    />

                    {brandsLoadingError && (
                        <ErrorComponent message={brandsLoadingError} />
                    )}

                    {errors.brandId?.message && (
                        <ErrorComponent message={errors.brandId.message} />
                    )}
                </div>

                <div>
                    <p className="text-xs text-gray-600">
                        Can’t find the brand you need?
                    </p>
                    <Link
                        to="/request/new-brand"
                        className="text-sm text-blue-600 hover:underline"
                    >
                        Submit a request to add new brand
                    </Link>
                </div>

                <div className="flex flex-col gap-1">
                    <FormInputLabel htmlFor="name">
                        Model name
                    </FormInputLabel>

                    <FormInput
                        id="name"
                        placeholder="Model name"
                        error={!!errors.name}
                        {...register("name")}
                        onBlur={() => clearErrors("name")}
                    />

                    {errors.name?.message && (
                        <ErrorComponent message={errors.name.message} />
                    )}
                </div>

                {error && (
                    <ErrorComponent message={error} />
                )}

                <Button
                    type="submit"
                    disabled={createModelRequestLoading}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                >
                    {createModelRequestLoading ? "Submitting..." : "Submit request"}
                </Button>

                <Link
                    to="/adverts/create"
                    className="text-center text-sm text-blue-600 hover:underline"
                >
                    Back to create advert page
                </Link>
            </Form>
        </div>
    );
};
