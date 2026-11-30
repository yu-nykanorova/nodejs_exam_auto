import type { IModel, IModelCreateRequest, IModelRequest } from "../interfaces/IModel.ts";
import { getItems, postItem } from "./api.service.ts";

export const modelService = {
    getModels: async (
        brandId?: string,
    ): Promise<IModel[]> => {
        return await getItems<IModel[]>("/models", {
            brandId,
        });
    },

    getModelRequests: async (): Promise<IModelRequest[]> => {
        return await getItems<IModelRequest[]>("/models/requests");
    },

    createModelRequest: async (body: IModelCreateRequest): Promise<IModelRequest> => {
        return await postItem<IModelRequest, IModelCreateRequest>("/models/requests", body);
    },
};