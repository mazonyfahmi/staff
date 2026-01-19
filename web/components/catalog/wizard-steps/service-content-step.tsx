"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { ServiceGalleryTab } from "@/components/catalog/service-gallery-tab";
import { FileText, Image as ImageIcon, ChevronRight, ChevronLeft, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";

const contentSchema = z.object({
    description: z.string().optional(),
    descriptionAr: z.string().optional(),
    requirements: z.string().optional(),
    requirementsAr: z.string().optional(),
});

type ContentFormValues = z.infer<typeof contentSchema>;

interface ServiceContentStepProps {
    defaultValues: ContentFormValues;
    serviceId: string;
    onNext: (data: ContentFormValues) => void;
    onBack: () => void;
}

export function ServiceContentStep({ defaultValues, serviceId, onNext, onBack }: ServiceContentStepProps) {
    const form = useForm<ContentFormValues>({
        resolver: zodResolver(contentSchema),
        defaultValues,
    });

    const onSubmit = (data: ContentFormValues) => {
        onNext(data);
    };

    return (
        <div className="space-y-8">
            <Form {...form}>
                <form id="content-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    {/* Section: Description */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                            <FileText className="h-4 w-4" />
                            Service Description
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem className="space-y-2">
                                        <FormLabel className="flex items-center gap-2">
                                            <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-blue-500/10 text-blue-600 text-xs font-bold">EN</span>
                                            Description
                                        </FormLabel>
                                        <FormControl>
                                            <Textarea
                                                {...field}
                                                rows={5}
                                                placeholder="Describe the service in detail..."
                                                className="resize-none bg-muted/30 border-muted-foreground/20 focus:bg-background transition-colors"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="descriptionAr"
                                render={({ field }) => (
                                    <FormItem className="space-y-2">
                                        <FormLabel className="flex items-center gap-2">
                                            <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-500/10 text-emerald-600 text-xs font-bold">AR</span>
                                            Description (Arabic)
                                        </FormLabel>
                                        <FormControl>
                                            <Textarea
                                                {...field}
                                                rows={5}
                                                dir="rtl"
                                                placeholder="وصف الخدمة بالتفصيل..."
                                                className="resize-none bg-muted/30 border-muted-foreground/20 focus:bg-background transition-colors"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>

                    {/* Section: Requirements */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                            <ListChecks className="h-4 w-4" />
                            Requirements
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="requirements"
                                render={({ field }) => (
                                    <FormItem className="space-y-2">
                                        <FormLabel className="flex items-center gap-2">
                                            <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-blue-500/10 text-blue-600 text-xs font-bold">EN</span>
                                            Requirements
                                        </FormLabel>
                                        <FormControl>
                                            <Textarea
                                                {...field}
                                                rows={4}
                                                placeholder="• Valid passport&#10;• Recent photo&#10;• Travel insurance"
                                                className="resize-none bg-muted/30 border-muted-foreground/20 focus:bg-background transition-colors font-mono text-sm"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="requirementsAr"
                                render={({ field }) => (
                                    <FormItem className="space-y-2">
                                        <FormLabel className="flex items-center gap-2">
                                            <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-500/10 text-emerald-600 text-xs font-bold">AR</span>
                                            Requirements (Arabic)
                                        </FormLabel>
                                        <FormControl>
                                            <Textarea
                                                {...field}
                                                rows={4}
                                                dir="rtl"
                                                placeholder="• جواز سفر ساري&#10;• صورة حديثة&#10;• تأمين سفر"
                                                className="resize-none bg-muted/30 border-muted-foreground/20 focus:bg-background transition-colors font-mono text-sm"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                </form>
            </Form>

            {/* Section: Gallery */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    <ImageIcon className="h-4 w-4" />
                    Image Gallery
                </div>

                <div className="rounded-xl border bg-card p-4">
                    <ServiceGalleryTab serviceId={serviceId} />
                </div>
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
                    type="submit"
                    form="content-form"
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
