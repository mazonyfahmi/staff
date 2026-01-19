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
import { BannerForm } from "@/components/catalog/banner-form";
import { Plus, Loader2 } from "lucide-react";
import {
    getBanners,
    createBanner,
    updateBanner,
    deleteBanner,
    type Banner,
    type CreateBannerData,
} from "@/features/catalog";
import { toast } from "sonner";

export default function BannersPage() {
    const [banners, setBanners] = useState<Banner[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const loadBanners = async () => {
        try {
            const data = await getBanners();
            setBanners(data);
        } catch (error) {
            toast.error("Failed to load banners");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadBanners();
    }, []);

    const handleCreate = async (data: CreateBannerData) => {
        await createBanner(data);
        toast.success("Banner added successfully");
        loadBanners();
    };

    const handleEdit = async (data: CreateBannerData) => {
        if (!editingBanner) return;
        await updateBanner(editingBanner.id, data);
        toast.success("Banner updated successfully");
        setEditingBanner(null);
        loadBanners();
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        await deleteBanner(deleteId);
        toast.success("Banner deleted");
        setDeleteId(null);
        loadBanners();
    };

    const openEdit = (banner: Banner) => {
        setEditingBanner(banner);
        setFormOpen(true);
    };

    const openCreate = () => {
        setEditingBanner(null);
        setFormOpen(true);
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
                    <h1 className="text-3xl font-bold tracking-tight">Banners</h1>
                    <p className="text-muted-foreground">Manage homepage banners</p>
                </div>
                <Button onClick={openCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Banner
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Banners ({banners.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {banners.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            No banners found. Click "Add Banner" to get started.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[100px]">Image</TableHead>
                                    <TableHead>Title</TableHead>
                                    <TableHead className="w-[100px]">Order</TableHead>
                                    <TableHead className="w-[100px]">Status</TableHead>
                                    <TableHead className="w-[100px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {banners.map((banner) => (
                                    <TableRow key={banner.id}>
                                        <TableCell>
                                            <div className="relative h-12 w-20 overflow-hidden rounded">
                                                <Image
                                                    src={banner.imageUrl}
                                                    alt={banner.title}
                                                    fill
                                                    sizes="80px"
                                                    className="object-cover"
                                                />
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">{banner.title}</span>
                                                {banner.titleAr && (
                                                    <>
                                                        <span className="text-muted-foreground">/</span>
                                                        <span className="text-sm text-muted-foreground" dir="rtl">
                                                            {banner.titleAr}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>{banner.order}</TableCell>
                                        <TableCell>
                                            <Badge variant={banner.isActive ? "default" : "secondary"}>
                                                {banner.isActive ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => openEdit(banner)}
                                                >
                                                    <Image
                                                        src="/icons/pen-new-square.528453.svg"
                                                        alt="Edit"
                                                        width={20}
                                                        height={20}
                                                        className="h-4 w-4"
                                                    />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setDeleteId(banner.id)}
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

            <BannerForm
                open={formOpen}
                onOpenChange={setFormOpen}
                banner={editingBanner}
                onSubmit={editingBanner ? handleEdit : handleCreate}
            />

            <ConfirmationDialog
                open={!!deleteId}
                onOpenChange={(open) => !open && setDeleteId(null)}
                title="Delete Banner"
                description="Are you sure you want to delete this banner? This action cannot be undone."
                confirmLabel="Delete"
                onConfirm={handleDelete}
                variant="destructive"
            />
        </div>
    );
}
