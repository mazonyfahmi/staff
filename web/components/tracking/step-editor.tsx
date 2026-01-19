"use client";

import { useState, useEffect } from "react";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Button } from "@/components/ui/button";
import { StepItem } from "./step-item";
import { Plus } from "lucide-react";
import { TrackingStep } from "@/features/tracking";

interface StepEditorProps {
    steps: TrackingStep[];
    onChange: (steps: TrackingStep[]) => void;
}

export function StepEditor({ steps, onChange }: StepEditorProps) {
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = steps.findIndex((step) => step.id === active.id);
            const newIndex = steps.findIndex((step) => step.id === over.id);

            const newSteps = arrayMove(steps, oldIndex, newIndex).map((step, index) => ({
                ...step,
                order: index + 1 // Re-index order
            }));

            onChange(newSteps);
        }
    };

    const handleStepChange = (id: string, field: string, value: string) => {
        const newSteps = steps.map(step =>
            step.id === id ? { ...step, [field]: value } : step
        );
        onChange(newSteps);
    };

    const handleDeleteStep = (id: string) => {
        const newSteps = steps.filter(step => step.id !== id)
            .map((step, index) => ({ ...step, order: index + 1 }));
        onChange(newSteps);
    };

    const handleAddStep = () => {
        const newStep: TrackingStep = {
            id: `temp-${Date.now()}`,
            name: "",
            nameAr: "",
            description: "",
            order: steps.length + 1
        };
        onChange([...steps, newStep]);
    };

    return (
        <div className="space-y-6">
            <div className="border-l-2 border-dashed border-muted pl-8 ml-4">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={steps.map(s => s.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {steps.map((step, index) => (
                            <StepItem
                                key={step.id}
                                id={step.id}
                                index={index}
                                name={step.name}
                                nameAr={step.nameAr || ""}
                                description={step.description || ""}
                                onChange={(field, value) => handleStepChange(step.id, field, value)}
                                onDelete={() => handleDeleteStep(step.id)}
                            />
                        ))}
                    </SortableContext>
                </DndContext>
            </div>

            <Button onClick={handleAddStep} variant="outline" className="w-full border-dashed">
                <Plus className="mr-2 h-4 w-4" />
                Add a new step
            </Button>
        </div>
    );
}
