"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Payment, approvePayment, rejectPayment } from "@/features/payments";
import { toast } from "sonner";
import { Check, X, Loader2, ZoomIn } from "lucide-react";

interface PaymentReviewDialogProps {
    payment: Payment | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function PaymentReviewDialog({
    payment,
    open,
    onOpenChange,
    onSuccess,
}: PaymentReviewDialogProps) {
    const [rejectionReason, setRejectionReason] = useState("");
    const [isRejecting, setIsRejecting] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showImageFull, setShowImageFull] = useState(false);

    if (!payment) return null;

    const handleApprove = async () => {
        setIsProcessing(true);
        try {
            await approvePayment(payment.id);
            toast.success("تم تأكيد الدفع بنجاح");
            onSuccess();
            onOpenChange(false);
        } catch (error) {
            toast.error("فشل تأكيد الدفع");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!rejectionReason) return;
        setIsProcessing(true);
        try {
            await rejectPayment(payment.id, rejectionReason);
            toast.success("تم رفض الدفع");
            onSuccess();
            onOpenChange(false);
        } catch (error) {
            toast.error("فشل رفض الدفع");
        } finally {
            setIsProcessing(false);
            setIsRejecting(false);
            setRejectionReason("");
        }
    };

    const receiptUrl = payment.receipt?.fileUrl || "/placeholder.png";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>مراجعة الدفع #{payment.id.slice(0, 8)}</DialogTitle>
                    <DialogDescription>
                        طلب رقم {payment.orderId.slice(0, 8)} - المستخدم {payment.order?.user?.email}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Receipt Image */}
                    <div className="relative group aspect-[3/4] bg-muted rounded-lg overflow-hidden border">
                        {payment.receipt?.fileUrl ? (
                            <>
                                <Image
                                    src={payment.receipt.fileUrl}
                                    alt="إيصال الدفع"
                                    fill
                                    className="object-contain"
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <Button variant="secondary" onClick={() => window.open(payment.receipt?.fileUrl, '_blank')}>
                                        <ZoomIn className="mr-2 h-4 w-4" />
                                        عرض الصورة كاملة
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center justify-center h-full text-muted-foreground">
                                لا يوجد إيصال
                            </div>
                        )}
                    </div>

                    {/* Info and Actions */}
                    <div className="space-y-6">
                        <div className="space-y-4 rounded-lg border p-4">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">المبلغ المطلوب</span>
                                <span className="font-bold text-lg">{payment.order?.totalAmount} SAR</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">المبلغ المدفوع</span>
                                <span className="font-bold text-lg">{payment.amount} SAR</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">الطريقة</span>
                                <span className="font-medium">تحويل بنكي</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">التاريخ</span>
                                <span>{new Date(payment.createdAt).toLocaleDateString('ar-SA')}</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="space-y-4">
                            {!isRejecting ? (
                                <div className="flex gap-3">
                                    <Button
                                        className="flex-1 bg-green-600 hover:bg-green-700"
                                        onClick={handleApprove}
                                        disabled={isProcessing}
                                    >
                                        {isProcessing ? <Loader2 className="animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                                        موافقة وتأكيد
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        className="flex-1"
                                        onClick={() => setIsRejecting(true)}
                                        disabled={isProcessing}
                                    >
                                        <X className="mr-2 h-4 w-4" />
                                        رفض
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">سبب الرفض (مطلوب)</label>
                                        <Textarea
                                            placeholder="يرجى توضيح سبب الرفض للعميل..."
                                            value={rejectionReason}
                                            onChange={(e) => setRejectionReason(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="destructive"
                                            className="flex-1"
                                            onClick={handleReject}
                                            disabled={!rejectionReason || isProcessing}
                                        >
                                            {isProcessing ? <Loader2 className="animate-spin" /> : "تأكيد الرفض"}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            className="flex-1"
                                            onClick={() => {
                                                setIsRejecting(false);
                                                setRejectionReason("");
                                            }}
                                            disabled={isProcessing}
                                        >
                                            إلغاء
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
