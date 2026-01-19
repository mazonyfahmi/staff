"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X, AlertTriangle, Loader2 } from "lucide-react";
import { uploadFile } from "@/features/catalog";

interface ImageUploadProps {
    value?: string;
    onChange: (url: string) => void;
    recommendedWidth?: number;
    recommendedHeight?: number;
    className?: string;
}

export function ImageUpload({
    value,
    onChange,
    recommendedWidth = 1600,
    recommendedHeight = 900,
    className,
}: ImageUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [dimensionWarning, setDimensionWarning] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Create local preview
        const localPreview = URL.createObjectURL(file);
        setPreviewUrl(localPreview);

        // Check dimensions
        const img = new window.Image();
        img.onload = () => {
            if (img.width !== recommendedWidth || img.height !== recommendedHeight) {
                setDimensionWarning(
                    `Recommended dimensions: ${recommendedWidth}x${recommendedHeight}px (Current: ${img.width}x${img.height})`
                );
            } else {
                setDimensionWarning(null);
            }
        };
        img.src = localPreview;

        // Upload file
        setIsUploading(true);
        try {
            const result = await uploadFile(file);
            onChange(result.url);
        } catch (error) {
            console.error("Upload failed:", error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemove = () => {
        onChange("");
        setPreviewUrl(null);
        setDimensionWarning(null);
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    const displayUrl = previewUrl || value;

    return (
        <div className={cn("space-y-2", className)}>
            <Input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
            />

            {displayUrl ? (
                <div className="relative group">
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                        <Image
                            src={displayUrl}
                            alt="Preview"
                            fill
                            className="object-cover"
                            unoptimized
                        />
                        {isUploading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                <Loader2 className="h-8 w-8 animate-spin text-white" />
                            </div>
                        )}
                    </div>
                    <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={handleRemove}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            ) : (
                <Button
                    type="button"
                    variant="outline"
                    className="w-full h-32 flex flex-col gap-2"
                    onClick={() => inputRef.current?.click()}
                    disabled={isUploading}
                >
                    {isUploading ? (
                        <Loader2 className="h-8 w-8 animate-spin" />
                    ) : (
                        <>
                            <Upload className="h-8 w-8" />
                            <span>Choose Image</span>
                            <span className="text-xs text-muted-foreground">
                                {recommendedWidth}x{recommendedHeight}px
                            </span>
                        </>
                    )}
                </Button>
            )}

            {dimensionWarning && (
                <div className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-500">
                    <AlertTriangle className="h-4 w-4" />
                    <span>{dimensionWarning}</span>
                </div>
            )}
        </div>
    );
}
