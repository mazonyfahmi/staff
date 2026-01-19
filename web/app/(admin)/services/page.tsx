"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { ServiceManagerDialog } from "@/components/catalog/service-manager-dialog";
import { Plus, Loader2, Layers } from "lucide-react";
import {
    getServices,
    deleteService,
    type Service,
} from "@/features/catalog";
import { toast } from "sonner";

export default function ServicesPage() {
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Wizard State (Create/Edit)
    const [wizardOpen, setWizardOpen] = useState(false);
    const [selectedService, setSelectedService] = useState<Service | null>(null);

    // State for Deletion
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const loadServices = async () => {
        try {
            const data = await getServices();
            setServices(data);
        } catch (error) {
            toast.error("Failed to load services");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadServices();
    }, []);

    const handleWizardUpdate = (updated: Service) => {
        setServices(prev => {
            const exists = prev.some(s => s.id === updated.id);
            if (exists) {
                return prev.map(s => s.id === updated.id ? updated : s);
            }
            return [updated, ...prev];
        });

        if (selectedService?.id === updated.id) {
            setSelectedService(updated);
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteService(deleteId);
            toast.success("Service deleted");
            setDeleteId(null);
            loadServices();
        } catch (error) {
            toast.error("Failed to delete service");
        }
    };

    const openCreate = () => {
        setSelectedService(null);
        setWizardOpen(true);
    };

    const openEdit = (service: Service) => {
        setSelectedService(service);
        setWizardOpen(true);
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "SAR",
        }).format(price);
    };

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Services</h1>
                    <p className="text-muted-foreground">Manage platform services via the new Wizard.</p>
                </div>
                <Button onClick={openCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Service
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Services ({services.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {services.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No services found. Click "Add Service" to get started.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[60px]">Icon</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead className="w-[100px]">Order</TableHead>
                                    <TableHead className="w-[100px]">Status</TableHead>
                                    <TableHead className="w-[200px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {services.map((service) => (
                                    <TableRow key={service.id}>
                                        <TableCell>
                                            {service.iconUrl ? (
                                                <div className="relative h-10 w-10 overflow-hidden rounded">
                                                    <Image
                                                        src={service.iconUrl}
                                                        alt={service.name}
                                                        fill
                                                        sizes="40px"
                                                        className="object-cover"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="h-10 w-10 flex items-center justify-center bg-muted rounded">
                                                    <Layers className="h-5 w-5 text-muted-foreground" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">{service.name}</span>
                                                {service.nameAr && (
                                                    <>
                                                        <span className="text-muted-foreground">/</span>
                                                        <span className="text-sm text-muted-foreground" dir="rtl">
                                                            {service.nameAr}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {formatPrice(service.price)}
                                        </TableCell>
                                        <TableCell>{service.order}</TableCell>
                                        <TableCell>
                                            <Badge variant={service.isActive ? "default" : "secondary"}>
                                                {service.isActive ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => openEdit(service)}
                                                >
                                                    <Layers className="mr-2 h-4 w-4" />
                                                    Manage Service
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setDeleteId(service.id)}
                                                >
                                                    <Image
                                                        src="/icons/trash-bin-trash.527928.svg"
                                                        alt="Delete"
                                                        width={20}
                                                        height={20}
                                                        className="h-4 w-4"
                                                    />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <ServiceManagerDialog
                open={wizardOpen}
                onOpenChange={setWizardOpen}
                service={selectedService}
                onUpdate={handleWizardUpdate}
            />

            <ConfirmationDialog
                open={!!deleteId}
                onOpenChange={(open) => !open && setDeleteId(null)}
                title="Delete Service"
                description="Are you sure you want to delete this service? This action cannot be undone."
                confirmLabel="Delete"
                onConfirm={handleDelete}
                variant="destructive"
            />
        </div>
    );
}
