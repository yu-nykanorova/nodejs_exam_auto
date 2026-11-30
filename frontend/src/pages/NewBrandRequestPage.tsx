import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../store/hooks/useAppDispatch.tsx";
import { useAppSelector } from "../store/hooks/useAppSelector.tsx";
import type { IBrandCreateRequest } from "../interfaces/IBrand.ts";
import { brandSliceActions } from "../store/slices/brandSlice.ts";
import { useForm } from "react-hook-form";
import { createBrandRequestValidator } from "../validators/brand.validator.ts";
import { joiResolver } from "@hookform/resolvers/joi";
import { Form } from "../components/ui/Form.tsx";
import { FormInputLabel } from "../components/ui/FormInputLabel.tsx";
import { FormInput } from "../components/ui/FormInput.tsx";
import { ErrorComponent } from "../components/ui/ErrorComponent.tsx";
import { Button } from "../components/ui/Button.tsx";

export const NewBrandRequestPage = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        clearErrors,
        formState: { errors },
    } = useForm<IBrandCreateRequest>({
        mode: "onSubmit",
        resolver: joiResolver(createBrandRequestValidator),
    });

    const { createBrandRequestLoading, error } = useAppSelector(
        ({ brandSlice }) => brandSlice,
    );

    const handleCreateBrandRequest = async (
        data: IBrandCreateRequest,
    ) => {
        try {
            await dispatch(
                brandSliceActions.createBrandRequest(data),
            ).unwrap();
            navigate("/my-adverts");
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="min-h-[calc(100vh-128px)] flex items-center justify-center p-4">
            <Form
                onSubmit={handleSubmit(handleCreateBrandRequest)}
                className="w-full max-w-md p-6 gap-5 rounded-lg shadow-md"
                noValidate
            >
                <h1 className="text-2xl font-semibold text-center">
                    Request a new brand
                </h1>

                <p className="text-sm text-gray-600">
                    Can't find the car brand you need?
                    Submit a request and our managers will review it.
                </p>

                <div className="flex flex-col gap-1">
                    <FormInputLabel htmlFor="name">
                        Brand name
                    </FormInputLabel>

                    <FormInput
                        id="name"
                        placeholder="Brand name"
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
                    disabled={createBrandRequestLoading}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                >
                    {createBrandRequestLoading ? "Submitting..." : "Submit request"}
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
