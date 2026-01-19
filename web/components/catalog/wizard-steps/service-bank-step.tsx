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
import { Building2, User, CreditCard, MapPin, ChevronLeft, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const bankSchema = z.object({
    bankName: z.string().optional(),
    bankAccountName: z.string().optional(),
    bankAccountNumber: z.string().optional(),
    bankBranch: z.string().optional(),
});

type BankFormValues = z.infer<typeof bankSchema>;

interface ServiceBankStepProps {
    defaultValues: BankFormValues;
    onSave: (data: BankFormValues) => void;
    onBack: () => void;
}

export function ServiceBankStep({ defaultValues, onSave, onBack }: ServiceBankStepProps) {
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<BankFormValues>({
        resolver: zodResolver(bankSchema),
        defaultValues,
    });

    const onSubmit = (data: BankFormValues) => {
        setSubmitting(true);
        onSave(data);
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Info Banner */}
                <div className="rounded-xl bg-gradient-to-r from-blue-500/10 via-blue-500/5 to-transparent border border-blue-500/20 p-4">
                    <div className="flex gap-3">
                        <div className="shrink-0 w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <h4 className="font-medium text-sm">Bank Account Information</h4>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                This information will be used to receive payments for this service.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Section: Bank Details */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        <Building2 className="h-4 w-4" />
                        Bank Details
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="bankName"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className="flex items-center gap-2">
                                        <Building2 className="h-4 w-4 text-muted-foreground" />
                                        Bank Name
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="e.g. Al Rajhi Bank"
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
                            name="bankBranch"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        Branch
                                        <span className="text-xs text-muted-foreground font-normal">(Optional)</span>
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="e.g. Riyadh Main Branch"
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

                {/* Section: Account Details */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        <CreditCard className="h-4 w-4" />
                        Account Details
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="bankAccountName"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-muted-foreground" />
                                        Account Holder Name
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Full name as on bank account"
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
                            name="bankAccountNumber"
                            render={({ field }) => (
                                <FormItem className="space-y-2">
                                    <FormLabel className="flex items-center gap-2">
                                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                                        IBAN / Account Number
                                    </FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="SA..."
                                            className="h-11 px-4 bg-muted/30 border-muted-foreground/20 focus:bg-background transition-colors font-mono"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormDescription className="text-xs">
                                        Saudi IBAN starts with SA followed by 22 digits
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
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
                        size="lg"
                        disabled={submitting}
                        className={cn(
                            "min-w-[180px] h-12 text-base font-medium gap-2",
                            "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400"
                        )}
                    >
                        {submitting ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <>
                                <Check className="h-5 w-5" />
                                Complete Setup
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
