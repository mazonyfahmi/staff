"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Service, createService, updateService } from "@/features/catalog";
import { ServiceBasicStep } from "./wizard-steps/service-basic-step";
import { ServiceContentStep } from "./wizard-steps/service-content-step";
import { ServiceFlowStep } from "./wizard-steps/service-flow-step";
import { ServiceBankStep } from "./wizard-steps/service-bank-step";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
  onUpdate: (service: Service) => void;
}

const STEPS = [
  { number: 1, title: "Basic Info", icon: "/icons/info-circle.527758.svg" },
  { number: 2, title: "Details & Gallery", icon: "/icons/gallery.528288.svg" },
  { number: 3, title: "Application Flow", icon: "/icons/layers.527771.svg" },
  { number: 4, title: "Bank Account", icon: "/icons/card.528100.svg" },
] as const;

type StepNumber = (typeof STEPS)[number]["number"];

function Stepper({
  currentStep,
}: {
  currentStep: StepNumber;
}) {
  const isStepCompleted = (stepNumber: number) => currentStep > stepNumber;
  const isStepCurrent = (stepNumber: number) => currentStep === stepNumber;

  return (
    <div className="relative">
      {/* Connector line for desktop */}
      <div className="absolute left-0 top-[18px] hidden h-0.5 w-full bg-muted sm:block" />

      {/*
        Mobile: horizontally scrollable stepper
        Desktop: evenly spaced
      */}
      <div className="flex w-full items-center gap-3 overflow-x-auto px-1 pb-1 sm:justify-between sm:gap-0 sm:overflow-visible">
        {STEPS.map((s) => {
          const completed = isStepCompleted(s.number);
          const current = isStepCurrent(s.number);

          return (
            <div
              key={s.number}
              className={cn(
                "relative z-10 flex flex-col items-center",
                "min-w-[88px] sm:min-w-0",
                "rounded-xl bg-background px-2 sm:px-4"
              )}
            >
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border-2",
                  "transition-colors duration-200",
                  completed || current
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted-foreground/60 bg-background text-muted-foreground"
                )}
              >
                {completed ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <div
                    className={cn(
                      "relative h-5 w-5",
                      completed || current ? "brightness-0 invert" : ""
                    )}
                  >
                    <Image src={s.icon} alt={s.title} fill className="object-contain" />
                  </div>
                )}
              </div>

              {/*
                On mobile, keep titles short and avoid wrapping too much.
                On desktop, show full label.
              */}
              <span
                className={cn(
                  "mt-2 max-w-[88px] truncate text-center text-[11px] font-medium sm:max-w-none sm:text-xs",
                  current ? "text-primary" : "text-muted-foreground"
                )}
                title={s.title}
              >
                {s.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ServiceManagerDialog({
  open,
  onOpenChange,
  service: initialService,
  onUpdate,
}: ServiceManagerDialogProps) {
  const [step, setStep] = useState<StepNumber>(1);
  const [service, setService] = useState<Service | null>(initialService);

  // Reset when dialog opens or initialService changes while open
  useEffect(() => {
    if (open) {
      setService(initialService);
      setStep(1);
    }
  }, [open, initialService]);

  const title = useMemo(
    () => (initialService ? "Edit Service" : "Add New Service"),
    [initialService]
  );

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
      toast.error(
        "Failed to save basic info: " + (error?.message || "Unknown error")
      );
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
      toast.error(
        "Failed to save details: " + (error?.message || "Unknown error")
      );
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
      toast.error(
        "Failed to save bank info: " + (error?.message || "Unknown error")
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          // Mobile: near full-screen; Desktop: centered modal
          "w-[calc(100vw-1rem)] max-w-none",
          "sm:max-w-4xl",
          // Height
          "h-[calc(100dvh-1rem)] sm:h-[90vh]",
          // Layout
          "flex flex-col p-0 gap-0 overflow-hidden",
          // Mobile corners
          "rounded-2xl sm:rounded-2xl"
        )}
      >
        {/* Header (sticky-like by being outside the scroll area) */}
        <div className="border-b bg-muted/30 px-4 py-4 sm:px-6">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">{title}</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Follow the steps to configure the service.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-5 sm:mt-8 mx-auto w-full max-w-2xl">
            <Stepper currentStep={step} />
          </div>
        </div>

        {/* Body (scroll area) */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
          {step === 1 && (
            <ServiceBasicStep
              defaultValues={{
                name: service?.name || "",
                nameAr: service?.nameAr || "",
                price: service?.price || 0,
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
      </DialogContent>
    </Dialog>
  );
}
