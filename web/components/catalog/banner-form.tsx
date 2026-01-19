"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { ImageUpload } from "./image-upload";
import { Loader2 } from "lucide-react";
import type { Banner, CreateBannerData } from "@/features/catalog";

interface BannerFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    banner?: Banner | null;
    onSubmit: (data: CreateBannerData) => Promise<void>;
}

export function BannerForm({ open, onOpenChange, banner, onSubmit }: BannerFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imageUrl, setImageUrl] = useState(banner?.imageUrl || "");

    const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateBannerData>({
        defaultValues: {
            title: banner?.title || "",
            titleAr: banner?.titleAr || "",
            linkUrl: banner?.linkUrl || "",
            isActive: banner?.isActive ?? true,
            order: banner?.order ?? 0,
        },
    });

    useEffect(() => {
        if (banner) {
            reset({
                title: banner.title,
                titleAr: banner.titleAr || "",
                linkUrl: banner.linkUrl || "",
                isActive: banner.isActive,
                order: banner.order || 0,
            });
            setImageUrl(banner.imageUrl || "");
        } else {
            reset({
                title: "",
                titleAr: "",
                linkUrl: "",
                isActive: true,
                order: 0,
            });
            setImageUrl("");
        }
    }, [banner, reset]);

    const handleFormSubmit = async (data: CreateBannerData) => {
        if (!imageUrl) return;

        setIsSubmitting(true);
        try {
            await onSubmit({ ...data, imageUrl });
            reset();
            setImageUrl("");
            onOpenChange(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        reset();
        setImageUrl(banner?.imageUrl || "");
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {banner ? "Edit Banner" : "Add New Banner"}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Image *</Label>
                        <ImageUpload
                            value={imageUrl}
                            onChange={setImageUrl}
                            recommendedWidth={1600}
                            recommendedHeight={900}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title (EN)</Label>
                            <Input
                                id="title"
                                {...register("title", { required: true })}
                                placeholder="Banner Title"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="titleAr">Title (AR)</Label>
                            <Input
                                id="titleAr"
                                {...register("titleAr")}
                                placeholder="عنوان البنر"
                                dir="rtl"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="linkUrl">Link URL (optional)</Label>
                        <Input
                            id="linkUrl"
                            {...register("linkUrl")}
                            placeholder="https://..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="order">Order</Label>
                            <Input
                                id="order"
                                type="number"
                                {...register("order", { valueAsNumber: true })}
                            />
                        </div>
                        <div className="flex items-center gap-2 pt-6">
                            <Checkbox
                                id="isActive"
                                {...register("isActive")}
                                defaultChecked={banner?.isActive ?? true}
                            />
                            <Label htmlFor="isActive">Active</Label>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={handleClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting || !imageUrl}>
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Saving...
                                </>
                            ) : banner ? (
                                "Save Changes"
                            ) : (
                                "Add"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
