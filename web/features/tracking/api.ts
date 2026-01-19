import { api } from "@/lib/api/client";
import type { TrackingTemplate, CreateTemplateDto, UpdateTemplateDto } from "./types";

// Get all templates (default to latest)
export async function getTemplates(): Promise<TrackingTemplate[]> {
    return api.get("api/admin/tracking/templates").json<TrackingTemplate[]>();
}

// Get single template details
export async function getTemplate(id: string): Promise<TrackingTemplate> {
    return api.get(`api/admin/tracking/templates/${id}`).json<TrackingTemplate>();
}

// Create new template
export async function createTemplate(data: CreateTemplateDto): Promise<TrackingTemplate> {
    return api.post("api/admin/tracking/templates", { json: data }).json<TrackingTemplate>();
}

// Update template (including steps)
export async function updateTemplate(id: string, data: UpdateTemplateDto): Promise<TrackingTemplate> {
    return api.patch(`api/admin/tracking/templates/${id}`, { json: data }).json<TrackingTemplate>();
}

// Publish template (sets status to PUBLISHED)
export async function publishTemplate(id: string): Promise<TrackingTemplate> {
    return api.post(`api/admin/tracking/templates/${id}/publish`).json<TrackingTemplate>();
}

// Archive template
export async function archiveTemplate(id: string): Promise<TrackingTemplate> {
    return api.post(`api/admin/tracking/templates/${id}/archive`).json<TrackingTemplate>();
}
