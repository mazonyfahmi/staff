import { api } from "@/lib/api/client";
import type {
    Banner,
    CreateBannerData,
    UpdateBannerData,
    Service,
    CreateServiceData,
    UpdateServiceData,
    UploadResponse,
} from "./types";

// ========== BANNERS ==========

export async function getBanners(): Promise<Banner[]> {
    return api.get("api/admin/banners").json<Banner[]>();
}

export async function getBanner(id: string): Promise<Banner> {
    return api.get(`api/admin/banners/${id}`).json<Banner>();
}

export async function createBanner(data: CreateBannerData): Promise<Banner> {
    return api.post("api/admin/banners", { json: data }).json<Banner>();
}

export async function updateBanner(id: string, data: UpdateBannerData): Promise<Banner> {
    return api.patch(`api/admin/banners/${id}`, { json: data }).json<Banner>();
}

export async function deleteBanner(id: string): Promise<void> {
    await api.delete(`api/admin/banners/${id}`);
}

// ========== SERVICES ==========

export async function getServices(): Promise<Service[]> {
    return api.get("api/admin/services").json<Service[]>();
}

export async function getService(id: string): Promise<Service> {
    return api.get(`api/admin/services/${id}`).json<Service>();
}

export async function createService(data: CreateServiceData): Promise<Service> {
    return api.post("api/admin/services", { json: data }).json<Service>();
}

export async function updateService(id: string, data: UpdateServiceData): Promise<Service> {
    return api.patch(`api/admin/services/${id}`, { json: data }).json<Service>();
}

export async function deleteService(id: string): Promise<void> {
    await api.delete(`api/admin/services/${id}`);
}

// ========== UPLOAD ==========

export async function uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    return api.post("api/admin/upload", { body: formData }).json<UploadResponse>();
}
