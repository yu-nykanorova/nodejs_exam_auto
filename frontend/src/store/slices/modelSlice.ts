import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { IModel, IModelCreateRequest, IModelRequest } from "../../interfaces/IModel.ts";
import { modelService } from "../../services/modelsServices.ts";
import { getError } from "../../utils/getError.ts";

type ModelSliceType = {
    models: IModel[];
    modelRequests: IModelRequest[];
    modelsLoading: boolean;
    modelRequestsLoading: boolean;
    createModelRequestLoading: boolean;
    error: string | null;
};

const initialState: ModelSliceType = {
    models: [],
    modelRequests: [],
    modelsLoading: false,
    modelRequestsLoading: false,
    createModelRequestLoading: false,
    error: null,
};

const loadModels = createAsyncThunk(
    "modelSlice/loadModels",
    async (
        brandId: string | undefined,
        thunkAPI,
    ) => {
        try {
            const models =
                await modelService.getModels(brandId);

            return thunkAPI.fulfillWithValue(models);
        } catch (error) {
            return thunkAPI.rejectWithValue(getError(error));
        }
    },
);

const loadModelRequests = createAsyncThunk(
    "modelSlice/loadModelRequests",
    async (_, thunkAPI) => {
        try {
            const requests =
                await modelService.getModelRequests();

            return thunkAPI.fulfillWithValue(requests);
        } catch (error) {
            return thunkAPI.rejectWithValue(getError(error));
        }
    },
);

const createModelRequest = createAsyncThunk(
    "modelSlice/createModelRequest",
    async (data: IModelCreateRequest, thunkAPI) => {
        try {
            const request = await modelService.createModelRequest(data);

            return thunkAPI.fulfillWithValue(request);
        } catch (error) {
            return thunkAPI.rejectWithValue(getError(error));
        }
    },
);

export const modelSlice = createSlice({
    name: "modelSlice",
    initialState,
    reducers: {
        clearModels: (state) => {
            state.models = [];
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Load models
            .addCase(
                loadModels.pending,
                (state) => {
                    state.modelsLoading = true;
                    state.error = null;
                },
            )
            .addCase(
                loadModels.fulfilled,
                (
                    state,
                    action: PayloadAction<IModel[]>,
                ) => {
                    state.models = action.payload;
                    state.modelsLoading = false;
                },
            )
            .addCase(
                loadModels.rejected,
                (state, action) => {
                    state.modelsLoading = false;
                    state.error =
                        (action.payload as string) ?? "Error";
                },
            )
            // Load model requests
            .addCase(
                loadModelRequests.pending,
                (state) => {
                    state.modelRequestsLoading = true;
                    state.error = null;
                },
            )
            .addCase(
                loadModelRequests.fulfilled,
                (
                    state,
                    action: PayloadAction<IModelRequest[]>,
                ) => {
                    state.modelRequests = action.payload;
                    state.modelRequestsLoading = false;
                },
            )
            .addCase(
                loadModelRequests.rejected,
                (state, action) => {
                    state.modelRequestsLoading = false;
                    state.error =
                        (action.payload as string) ?? "Error";
                },
            )
            // Create model request
            .addCase(
                createModelRequest.pending,
                (state) => {
                    state.createModelRequestLoading = true;
                    state.error = null;
                },
            )
            .addCase(
                createModelRequest.fulfilled,
                (state) => {
                    state.createModelRequestLoading = false;
                },
            )
            .addCase(
                createModelRequest.rejected,
                (state, action) => {
                    state.createModelRequestLoading = false;
                    state.error = (action.payload as string) ?? "Error";
                }
            )
    },
});

export const modelSliceActions = {
    ...modelSlice.actions,
    loadModels,
    loadModelRequests,
    createModelRequest,
};

