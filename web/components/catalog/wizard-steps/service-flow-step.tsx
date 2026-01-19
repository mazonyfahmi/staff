"use client";

import { Button } from "@/components/ui/button";
import { ServiceFormBuilderTab } from "@/components/catalog/service-form-builder-tab";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";

interface ServiceFlowStepProps {
    serviceId: string;
    onNext: () => void;
    onBack: () => void;
}

export function ServiceFlowStep({ serviceId, onNext, onBack }: ServiceFlowStepProps) {
    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    <FileText className="h-4 w-4" />
                    Application Flow
                </div>
                <p className="text-sm text-muted-foreground">
                    Define the steps and fields users must complete when applying for this service.
                </p>
            </div>

            {/* Form Builder Section */}
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                <ServiceFormBuilderTab serviceId={serviceId} />
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onBack}
                    size="lg"
                    className="h-12 px-6 gap-2"
                >
                    <ChevronLeft className="h-5 w-5" />
                    Previous
                </Button>
                <Button
                    type="button"
                    onClick={onNext}
                    size="lg"
                    className="min-w-[160px] h-12 text-base font-medium gap-2"
                >
                    Save & Continue
                    <ChevronRight className="h-5 w-5" />
                </Button>
            </div>
        </div>
    );
}
