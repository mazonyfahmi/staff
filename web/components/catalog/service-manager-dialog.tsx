"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from "@/components/ui/dialog";
import { Service, createService, updateService } from "@/features/catalog";
import { ServiceBasicStep } from "./wizard-steps/service-basic-step";
import { ServiceContentStep } from "./wizard-steps/service-content-step";
import { ServiceFlowStep } from "./wizard-steps/service-flow-step";
import { ServiceBankStep } from "./wizard-steps/service-bank-step";
import { toast } from "sonner";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceManagerDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    service: Service | null;
    onUpdate: (service: Service) => void;
}

const STEPS = [
    { number: 1, title: "Basic Info", shortTitle: "Basic", icon: "/icons/info-circle.527758.svg" },
    { number: 2, title: "Details & Gallery", shortTitle: "Details", icon: "/icons/gallery.528288.svg" },
    { number: 3, title: "Application Flow", shortTitle: "Flow", icon: "/icons/layers.527771.svg" },
    { number: 4, title: "Bank Account", shortTitle: "Bank", icon: "/icons/card.528100.svg" },
];

export function ServiceManagerDialog({
    open,
    onOpenChange,
    service: initialService,
    onUpdate,
}: ServiceManagerDialogProps) {
    const [step, setStep] = useState(1);
    const [service, setService] = useState<Service | null>(initialService);

    // Reset when dialog opens
    useEffect(() => {
        if (open) {
            setService(initialService);
            setStep(1);
        }
    }, [open]); // Only run on open change

    const handleBasicNext = async (data: any) => {
        try {
            if (!service) {
                const newService = await createService(data);
                setService(newService);
                onUpdate(newService);
                setStep(2);
                toast.success("Service created! Proceeding to details.");
            } else {
                const updated = await updateService(service.id, data);
                setService(updated);
                onUpdate(updated);
                setStep(2);
                toast.success("Basic info updated");
            }
        } catch (error: any) {
            console.error(error);
            toast.error("Failed to save basic info: " + (error.message || "Unknown error"));
        }
    };

    const handleContentNext = async (data: any) => {
        if (!service) return;
        try {
            const updated = await updateService(service.id, data);
            setService(updated);
            onUpdate(updated);
            setStep(3);
            toast.success("Details updated");
        } catch (error: any) {
            console.error(error);
            toast.error("Failed to save details: " + (error.message || "Unknown error"));
        }
    };

    const handleFlowNext = () => {
        setStep(4);
    };

    const handleBankSave = async (data: any) => {
        if (!service) return;
        try {
            const updated = await updateService(service.id, data);
            setService(updated);
            onUpdate(updated);
            toast.success("Service setup complete!");
            onOpenChange(false);
        } catch (error: any) {
            console.error(error);
            toast.error("Failed to save bank info: " + (error.message || "Unknown error"));
        }
    };

    const isStepCompleted = (stepNumber: number) => step > stepNumber;
    const isStepCurrent = (stepNumber: number) => step === stepNumber;

    // Calculate progress percentage for animated bar
    const progressPercentage = ((step - 1) / (STEPS.length - 1)) * 100;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={cn(
                "flex flex-col p-0 gap-0 overflow-hidden",
                // Responsive sizing
                "w-[95vw] max-w-5xl",
                "h-[95vh] sm:h-[90vh]",
                // Border radius
                "rounded-xl sm:rounded-2xl"
            )}>
                {/* Header Section */}
                <div className="shrink-0 border-b bg-gradient-to-b from-muted/50 to-background px-4 sm:px-6 py-4 sm:py-5">
                    <DialogHeader className="space-y-1">
                        <DialogTitle className="text-lg sm:text-xl font-semibold tracking-tight">
                            {initialService ? "Edit Service" : "Add New Service"}
                        </DialogTitle>
                        <DialogDescription className="text-sm text-muted-foreground">
                            Follow the steps to configure the service.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Stepper Header - Desktop */}
                    <div className="hidden sm:flex items-center justify-between mt-6 sm:mt-8 relative max-w-3xl mx-auto w-full px-4">
                        {/* Background Progress Line */}
                        <div className="absolute left-0 top-[20px] w-full h-0.5 bg-muted rounded-full -z-10" />
                        {/* Active Progress Line */}
                        <div
                            className="absolute left-0 top-[20px] h-0.5 bg-primary rounded-full -z-10 transition-all duration-500 ease-out"
                            style={{ width: `${progressPercentage}%` }}
                        />

                        {STEPS.map((s, index) => {
                            const completed = isStepCompleted(s.number);
                            const current = isStepCurrent(s.number);

                            return (
                                <div
                                    key={s.number}
                                    className="flex flex-col items-center bg-background px-3 sm:px-4 z-10"
                                >
                                    {/* Step Circle */}
                                    <div
                                        className={cn(
                                            "w-10 h-10 rounded-full flex items-center justify-center border-2",
                                            "transition-all duration-300 ease-out",
                                            "shadow-sm",
                                            completed && "border-primary bg-primary text-primary-foreground scale-100",
                                            current && "border-primary bg-primary text-primary-foreground scale-110 shadow-lg shadow-primary/25",
                                            !completed && !current && "border-muted-foreground/40 bg-background text-muted-foreground"
                                        )}
                                    >
                                        {completed ? (
                                            <Check className="w-5 h-5 animate-in zoom-in-50 duration-200" />
                                        ) : (
                                            <div className={cn(
                                                "relative w-5 h-5 transition-all duration-200",
                                                (completed || current) && "brightness-0 invert"
                                            )}>
                                                <Image
                                                    src={s.icon}
                                                    alt={s.title}
                                                    fill
                                                    className="object-contain"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {/* Step Title */}
                                    <span
                                        className={cn(
                                            "text-xs mt-2 font-medium transition-colors duration-200 text-center",
                                            "max-w-[80px] truncate",
                                            current && "text-primary",
                                            completed && "text-primary/80",
                                            !current && !completed && "text-muted-foreground"
                                        )}
                                    >
                                        {s.title}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Stepper Header - Mobile (Compact) */}
                    <div className="sm:hidden mt-4">
                        {/* Progress Bar */}
                        <div className="relative h-1.5 bg-muted rounded-full overflow-hidden mb-3">
                            <div
                                className="absolute inset-y-0 left-0 bg-primary rounded-full transition-all duration-500 ease-out"
                                style={{ width: `${progressPercentage}%` }}
                            />
                        </div>

                        {/* Current Step Indicator */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center",
                                    "bg-primary text-primary-foreground shadow-md"
                                )}>
                                    <div className="relative w-4 h-4 brightness-0 invert">
                                        <Image
                                            src={STEPS[step - 1].icon}
                                            alt={STEPS[step - 1].title}
                                            fill
                                            className="object-contain"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm font-medium">{STEPS[step - 1].title}</p>
                                    <p className="text-xs text-muted-foreground">Step {step} of {STEPS.length}</p>
                                </div>
                            </div>

                            {/* Step Pills */}
                            <div className="flex gap-1">
                                {STEPS.map((s) => (
                                    <div
                                        key={s.number}
                                        className={cn(
                                            "w-2 h-2 rounded-full transition-all duration-200",
                                            s.number === step && "bg-primary w-4",
                                            s.number < step && "bg-primary/60",
                                            s.number > step && "bg-muted-foreground/30"
                                        )}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                    <div className="max-w-3xl mx-auto">
                        {step === 1 && (
                            <ServiceBasicStep
                                defaultValues={{
                                    name: service?.name || "",
                                    nameAr: service?.nameAr || "",
                                    price: service?.price || 0,
                                    serviceType: (service as any)?.serviceType || "UMRAH_VISA",
                                    isActive: service?.isActive ?? true,
                                    iconUrl: service?.iconUrl || "",
                                }}
                                onNext={handleBasicNext}
                                isCreating={!service}
                            />
                        )}

                        {step === 2 && service && (
                            <ServiceContentStep
                                defaultValues={{
                                    description: service.description || "",
                                    descriptionAr: service.descriptionAr || "",
                                    requirements: service.requirements || "",
                                    requirementsAr: service.requirementsAr || "",
                                }}
                                serviceId={service.id}
                                onNext={handleContentNext}
                                onBack={() => setStep(1)}
                            />
                        )}

                        {step === 3 && service && (
                            <ServiceFlowStep
                                serviceId={service.id}
                                onNext={handleFlowNext}
                                onBack={() => setStep(2)}
                            />
                        )}

                        {step === 4 && service && (
                            <ServiceBankStep
                                defaultValues={{
                                    bankName: service.bankName || "",
                                    bankAccountName: service.bankAccountName || "",
                                    bankAccountNumber: service.bankAccountNumber || "",
                                    bankBranch: service.bankBranch || "",
                                }}
                                onSave={handleBankSave}
                                onBack={() => setStep(3)}
                            />
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
