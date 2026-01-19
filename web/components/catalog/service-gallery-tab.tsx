"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, Trash2, Loader2, Image as ImageIcon, Upload } from "lucide-react";
import { toast } from "sonner";
import { fetchWithAuth } from "@/lib/api";
import { uploadFile } from "@/features/catalog";
import Image from "next/image";

interface ServiceImage {
    id: string;
    url: string;
    order: number;
}

interface ServiceGalleryTabProps {
    serviceId: string;
}

export function ServiceGalleryTab({ serviceId }: ServiceGalleryTabProps) {
    const [images, setImages] = useState<ServiceImage[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Initial load
    useState(() => {
        loadImages();
    });

    async function loadImages() {
        try {
            const data = await fetchWithAuth(`/api/admin/services/${serviceId}/gallery`);
            setImages(data);
        } catch (error) {
            toast.error("Failed to load gallery");
        } finally {
            setLoading(false);
        }
    }

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        let successCount = 0;

        try {
            // 1. Upload files to storage and get URLs
            const uploadPromises = Array.from(files).map(async (file) => {
                try {
                    const { url } = await uploadFile(file);
                    return url;
                } catch (err) {
                    console.error("File upload failed", err);
                    return null;
                }
            });

            const urls = (await Promise.all(uploadPromises)).filter((u): u is string => !!u);

            // 2. Add URLs to gallery
            // We do this sequentially or parallel? Parallel is fine.
            const addPromises = urls.map(async (url) => {
                try {
                    await fetchWithAuth(`/api/admin/services/${serviceId}/gallery`, {
                        method: "POST",
                        body: JSON.stringify({ url }),
                    });
                    successCount++;
                } catch (err) {
                    console.error("Gallery add failed", err);
                }
            });

            await Promise.all(addPromises);

            if (successCount > 0) {
                toast.success(`Added ${successCount} images`);
                await loadImages();
            } else if (urls.length > 0) {
                toast.error("Failed to add images to gallery details");
            }
        } catch (error) {
            console.error(error);
            toast.error("Error processing uploads");
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const handleRemoveImage = async (imageId: string) => {
        try {
            await fetchWithAuth(`/api/admin/services/${serviceId}/gallery/${imageId}`, {
                method: "DELETE",
            });
            setImages(images.filter((img) => img.id !== imageId));
            toast.success("Image removed");
        } catch (error) {
            toast.error("Failed to remove image");
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    Service Gallery
                </CardTitle>
                <CardDescription>
                    Add images to showcase this service. You can upload multiple images at once.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Upload Area */}
                <div
                    className="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => !uploading && fileInputRef.current?.click()}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileSelect}
                        disabled={uploading}
                    />

                    {uploading ? (
                        <div className="flex flex-col items-center gap-2">
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p className="text-sm text-muted-foreground">Uploading images...</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2">
                            <div className="p-3 bg-primary/10 rounded-full">
                                <Upload className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-semibold text-lg">Click to upload images</h3>
                            <p className="text-sm text-muted-foreground max-w-xs">
                                Support multiple file upload. Recommended size: 1600x900px.
                            </p>
                        </div>
                    )}
                </div>

                {/* Images Grid */}
                {images.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground border rounded-lg bg-muted/20">
                        <ImageIcon className="mx-auto h-12 w-12 mb-4 opacity-50" />
                        <p>No images yet.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                        {images.map((image) => (
                            <div
                                key={image.id}
                                className="relative group aspect-video rounded-lg overflow-hidden border bg-background"
                            >
                                <Image
                                    src={image.url}
                                    alt="Service image"
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 50vw, 25vw"
                                    unoptimized
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <Button
                                        variant="destructive"
                                        size="icon"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRemoveImage(image.id);
                                        }}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
