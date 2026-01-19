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
    FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ImageUpload } from "@/components/catalog/image-upload";
import { Loader2, Type, Globe, DollarSign, Power, ImageIcon, ChevronRight, Tag } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const basicSchema = z.object({
    name: z.string().min(2, "Name is required"),
    nameAr: z.string().optional(),
    price: z.number().min(0, "Price must be positive"),
    serviceType: z.enum(["UMRAH_VISA", "UMRAH_PACKAGE", "TOURIST_VISA"]).default("UMRAH_VISA"),
    isActive: z.boolean(),
    iconUrl: z.string().optional(),
});

type BasicFormValues = z.infer<typeof basicSchema>;

interface ServiceBasicStepProps {
    defaultValues: BasicFormValues;
    onNext: (data: BasicFormValues) => void;
    isCreating?: boolean;
}

export function ServiceBasicStep({ defaultValues, onNext, isCreating = false }: ServiceBasicStepProps) {
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<BasicFormValues>({
        resolver: zodResolver(basicSchema),
        defaultValues,
    });

    // Reset form when defaultValues change (e.g., when editing a service)
    useEffect(() => {
        form.reset({
            ...defaultValues,
            price: typeof defaultValues.price === 'string'
                ? parseFloat(defaultValues.price) || 0
                : defaultValues.price || 0,
        });
    }, [defaultValues, form]);

    const onSubmit = (data: BasicFormValues) => {
        setSubmitting(true);
        onNext(data);
        setSubmitting(false);
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Section: Service Identity */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        <Type className="h-4 w-4" />
                        Service Identity
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className="flex items-center gap-2">
                                        <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-blue-500/10 text-blue-600 text-xs font-bold">EN</span>
                                        Service Name
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="e.g. Tourist Visa"
                                            className="h-11 px-4 bg-muted/30 border-muted-foreground/20 focus:bg-background transition-colors"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="nameAr"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className="flex items-center gap-2">
                                        <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-500/10 text-emerald-600 text-xs font-bold">AR</span>
                                        Service Name (Arabic)
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="تأشيرة سياحية"
                                            dir="rtl"
                                            className="h-11 px-4 bg-muted/30 border-muted-foreground/20 focus:bg-background transition-colors"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                {/* Section: Pricing & Status */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        <DollarSign className="h-4 w-4" />
                        Pricing & Status
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel>Price (SAR)</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                                                SAR
                                            </span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                placeholder="0.00"
                                                className="h-11 pl-12 pr-4 bg-muted/30 border-muted-foreground/20 focus:bg-background transition-colors font-mono"
                                                value={field.value}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    field.onChange(val === '' ? 0 : parseFloat(val));
                                                }}
                                                onBlur={field.onBlur}
                                                name={field.name}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="serviceType"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className="flex items-center gap-2">
                                        <Tag className="h-4 w-4 text-purple-500" />
                                        نوع الخدمة
                                    </FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="h-11 bg-muted/30 border-muted-foreground/20">
                                                <SelectValue placeholder="اختر نوع الخدمة" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="UMRAH_VISA">عمرة تأشيرة</SelectItem>
                                            <SelectItem value="UMRAH_PACKAGE">عمرة باقة</SelectItem>
                                            <SelectItem value="TOURIST_VISA">زيارة / تأشيرة سياحية</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="isActive"
                            render={({ field }) => (
                                <FormItem className={cn(
                                    "flex flex-row items-center justify-between rounded-xl border p-4 h-[72px]",
                                    "bg-gradient-to-r transition-all duration-300",
                                    field.value
                                        ? "from-emerald-500/10 to-emerald-500/5 border-emerald-500/30"
                                        : "from-muted/50 to-muted/30 border-muted-foreground/20"
                                )}>
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base flex items-center gap-2">
                                            <Power className={cn(
                                                "h-4 w-4 transition-colors",
                                                field.value ? "text-emerald-500" : "text-muted-foreground"
                                            )} />
                                            {field.value ? "Active" : "Inactive"}
                                        </FormLabel>
                                        <FormDescription className="text-xs">
                                            {field.value ? "Visible to customers" : "Hidden from customers"}
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            className="data-[state=checked]:bg-emerald-500"
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                {/* Section: Service Icon */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        <ImageIcon className="h-4 w-4" />
                        Service Icon
                    </div>

                    <FormField
                        control={form.control}
                        name="iconUrl"
                        render={({ field }) => (
                            <FormItem>
                                <div className="rounded-xl border border-dashed border-muted-foreground/30 p-4 bg-muted/20">
                                    <FormControl>
                                        <ImageUpload
                                            value={field.value || ""}
                                            onChange={field.onChange}
                                            recommendedWidth={200}
                                            recommendedHeight={200}
                                        />
                                    </FormControl>
                                </div>
                                <FormDescription className="text-center text-xs">
                                    Recommended: 200×200px, PNG or SVG
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-6 border-t">
                    <Button
                        type="submit"
                        disabled={submitting}
                        size="lg"
                        className="min-w-[160px] h-12 text-base font-medium gap-2"
                    >
                        {submitting ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <>
                                {isCreating ? "Create & Continue" : "Save & Continue"}
                                <ChevronRight className="h-5 w-5" />
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
