import { getItems, postItem } from "./api.service.ts";
import type { IBrand, IBrandCreateRequest, IBrandRequest } from "../interfaces/IBrand.ts";

export const brandService = {
    getBrands: async (): Promise<IBrand[]> => {
        return await getItems<IBrand[]>("/brands");
    },

    getBrandRequests: async (): Promise<IBrandRequest[]> => {
        return await getItems<IBrandRequest[]>("/brands/requests");
    },

    createBrandRequest: async (body: IBrandCreateRequest): Promise<IBrandRequest> => {
        return await postItem<IBrandRequest, IBrandCreateRequest>("/brands/requests", body);
    },
};
