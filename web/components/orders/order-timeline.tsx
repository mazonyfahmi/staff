"use client";

import { cn } from "@/lib/utils";
import { Check, Circle, Clock, SkipForward } from "lucide-react";
import type { OrderStepStatus, StepStatus } from "@/features/orders";

interface OrderTimelineProps {
    steps: OrderStepStatus[];
    className?: string;
}

const stepStatusConfig: Record<StepStatus, { icon: typeof Check; color: string }> = {
    COMPLETED: { icon: Check, color: "text-green-500 bg-green-100 dark:bg-green-900" },
    IN_PROGRESS: { icon: Clock, color: "text-blue-500 bg-blue-100 dark:bg-blue-900" },
    PENDING: { icon: Circle, color: "text-gray-400 bg-gray-100 dark:bg-gray-800" },
    SKIPPED: { icon: SkipForward, color: "text-yellow-500 bg-yellow-100 dark:bg-yellow-900" },
};

export function OrderTimeline({ steps, className }: OrderTimelineProps) {
    const sortedSteps = [...steps].sort((a, b) => a.stepOrder - b.stepOrder);

    return (
        <div className={cn("space-y-4", className)}>
            {sortedSteps.map((step, index) => {
                const config = stepStatusConfig[step.status];
                const Icon = config.icon;
                const isLast = index === sortedSteps.length - 1;

                return (
                    <div key={step.id} className="flex gap-4">
                        {/* Icon & Line */}
                        <div className="flex flex-col items-center">
                            <div className={cn("flex h-8 w-8 items-center justify-center rounded-full", config.color)}>
                                <Icon className="h-4 w-4" />
                            </div>
                            {!isLast && (
                                <div className="w-0.5 flex-1 bg-border my-1" />
                            )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 pb-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium">{step.stepNameAr || step.stepName}</p>
                                    <p className="text-sm text-muted-foreground">{step.stepName}</p>
                                </div>
                                <div className="text-right text-sm text-muted-foreground">
                                    {step.completedAt ? (
                                        <span className="text-green-600">
                                            {new Date(step.completedAt).toLocaleDateString("ar-SA")}
                                        </span>
                                    ) : step.startedAt ? (
                                        <span className="text-blue-600">بدأ</span>
                                    ) : (
                                        <span>بانتظار</span>
                                    )}
                                </div>
                            </div>
                            {step.notes && (
                                <p className="mt-1 text-sm text-muted-foreground">{step.notes}</p>
                            )}
                        </div>
                    </div>
                );
            })}

            {steps.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                    لا توجد خطوات تتبع لهذا الطلب
                </div>
            )}
        </div>
    );
}
