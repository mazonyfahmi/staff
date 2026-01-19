"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { ServiceDetailsTab } from "@/components/catalog/service-details-tab";
import { ServiceGalleryTab } from "@/components/catalog/service-gallery-tab";
import { ServiceFormBuilderTab } from "@/components/catalog/service-form-builder-tab";
import { fetchWithAuth } from "@/lib/api";

interface Service {
    id: string;
    name: string;
    nameAr?: string;
    description?: string;
    descriptionAr?: string;
    iconUrl?: string;
    price: number;
    isActive: boolean;
    order: number;
}

export default function ServiceEditPage() {
    const params = useParams();
    const router = useRouter();
    const serviceId = params.id as string;

    const [service, setService] = useState<Service | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadService();
    }, [serviceId]);

    const loadService = async () => {
        try {
            const data = await fetchWithAuth(`/api/admin/services/${serviceId}`);
            setService(data);
        } catch (error: any) {
            console.error("Load service error:", error);
            toast.error(error.message || "Failed to load service");
            // router.push("/services");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!service) {
        return (
            <div className="flex h-96 items-center justify-center">
                <p className="text-muted-foreground">Service not found</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.push("/services")}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">{service.name}</h1>
                        <p className="text-sm text-muted-foreground">
                            Edit service details, gallery, and application form
                        </p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="details" className="space-y-6">
                <TabsList className="grid w-full max-w-md grid-cols-3">
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="gallery">Gallery</TabsTrigger>
                    <TabsTrigger value="form">Application Flow</TabsTrigger>
                </TabsList>

                <TabsContent value="details">
                    <ServiceDetailsTab
                        service={service}
                        onUpdate={(updated) => setService(updated)}
                    />
                </TabsContent>

                <TabsContent value="gallery">
                    <ServiceGalleryTab serviceId={serviceId} />
                </TabsContent>

                <TabsContent value="form">
                    <ServiceFormBuilderTab serviceId={serviceId} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
