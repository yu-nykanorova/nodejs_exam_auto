import { BrandRequestStatusEnum } from "../enums/brand-request-status.enum.js";
import {
    IBrand,
    IBrandCreateRequestDTO,
    IBrandRequest,
} from "../interfaces/brand.interface.js";
import { Brand } from "../models/brand.model.js";
import { BrandRequest } from "../models/brand-request.model.js";

class BrandRepository {
    public async getAllBrands(): Promise<IBrand[]> {
        return await Brand.find();
    }

    public async getById(brandId: string): Promise<IBrand | null> {
        return await Brand.findById(brandId);
    }

    public async getByName(brandName: string): Promise<IBrand | null> {
        return await Brand.findOne({ name: new RegExp(`^${brandName}$`, "i") });
    }

    public async createBrand(brandName: string): Promise<IBrand> {
        return await Brand.create({ name: brandName });
    }

    public async getBrandRequests(): Promise<IBrandRequest[]> {
        return await BrandRequest.find()
            .populate("_ownerId", "name email")
            .sort({ createdAt: -1 });
    }

    public async getBrandRequestById(
        id: string,
    ): Promise<IBrandRequest | null> {
        return await BrandRequest.findById(id).populate(
            "_ownerId",
            "name email",
        );
    }

    public async createBrandRequest(
        dto: IBrandCreateRequestDTO & { _ownerId: string },
        status: BrandRequestStatusEnum,
    ): Promise<IBrandRequest> {
        return await BrandRequest.create({ ...dto, status });
    }

    public async updateBrandRequestStatus(
        id: string,
        dto: { status: BrandRequestStatusEnum },
    ): Promise<IBrandRequest | null> {
        return await BrandRequest.findByIdAndUpdate(id, dto, {
            returnDocument: "after",
        });
    }
}

export const brandRepository = new BrandRepository();
