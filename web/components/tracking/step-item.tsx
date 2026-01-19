"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GripVertical, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepItemProps {
    id: string;
    index: number;
    name: string;
    nameAr: string;
    description: string;
    onChange: (field: string, value: string) => void;
    onDelete: () => void;
}

export function StepItem({
    id,
    index,
    name,
    nameAr,
    description,
    onChange,
    onDelete,
}: StepItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : "auto",
    };

    return (
        <div ref={setNodeRef} style={style} className={cn("relative mb-4", isDragging && "opacity-50")}>
            <Card>
                <CardContent className="p-4 flex gap-4 items-start">
                    <div
                        {...attributes}
                        {...listeners}
                        className="mt-2 cursor-move text-muted-foreground hover:text-foreground"
                    >
                        <GripVertical className="h-5 w-5" />
                    </div>

                    <div className="flex-1 space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-muted-foreground">Name (Arabic)</label>
                                <Input
                                    value={nameAr}
                                    onChange={(e) => onChange('nameAr', e.target.value)}
                                    placeholder="e.g. Order Review"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-muted-foreground">Name (English)</label>
                                <Input
                                    value={name}
                                    onChange={(e) => onChange('name', e.target.value)}
                                    placeholder="e.g. Order Review"
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Description (Optional)</label>
                            <Input
                                value={description}
                                onChange={(e) => onChange('description', e.target.value)}
                                placeholder="e.g. A short description for the customer..."
                            />
                        </div>
                    </div>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={onDelete}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </CardContent>
            </Card>

            <div className="absolute -left-8 top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-bold text-muted-foreground">
                {index + 1}
            </div>
        </div>
    );
}
