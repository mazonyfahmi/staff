"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { PaymentReviewDialog } from "@/components/payments/payment-review-dialog";
import { Loader2, Eye, RefreshCw } from "lucide-react";
import { getPayments, type Payment } from "@/features/payments";
import { toast } from "sonner";
import Link from "next/link";

export default function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("PENDING");
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

    const loadPayments = async () => {
        setIsLoading(true);
        try {
            const params: any = {};
            if (activeTab !== "ALL") params.status = activeTab;

            const data = await getPayments(params);
            setPayments(data);
        } catch (error) {
            toast.error("Failed to load payments");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadPayments();
    }, [activeTab]);

    const handlePaymentUpdated = () => {
        loadPayments();
        setSelectedPayment(null);
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "SAR",
        }).format(price);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
                    <p className="text-muted-foreground">Review bank transfers and payment status</p>
                </div>
                <Button variant="outline" size="icon" onClick={loadPayments}>
                    <RefreshCw className="h-4 w-4" />
                </Button>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                    <TabsTrigger value="PENDING">Pending Review</TabsTrigger>
                    <TabsTrigger value="ALL">All Payments</TabsTrigger>
                </TabsList>

                <Card>
                    <CardContent className="pt-6">
                        {isLoading ? (
                            <div className="flex h-32 items-center justify-center">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : payments.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                No payments found
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Reference ID</TableHead>
                                        <TableHead>Order #</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="w-[100px]">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payments.map((payment) => (
                                        <TableRow key={payment.id}>
                                            <TableCell className="font-mono text-xs">
                                                {payment.id.slice(0, 8)}
                                            </TableCell>
                                            <TableCell>
                                                <Link href={`/orders/${payment.orderId}`} className="text-primary hover:underline font-mono">
                                                    #{payment.orderId.slice(0, 8)}
                                                </Link>
                                            </TableCell>
                                            <TableCell className="font-bold">
                                                {formatPrice(payment.amount)}
                                            </TableCell>
                                            <TableCell>
                                                <PaymentStatusBadge status={payment.status} />
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {formatDate(payment.createdAt)}
                                            </TableCell>
                                            <TableCell>
                                                {payment.status === 'PENDING' ? (
                                                    <Button size="sm" onClick={() => setSelectedPayment(payment)}>
                                                        Review
                                                    </Button>
                                                ) : (
                                                    <Button size="sm" variant="ghost" onClick={() => setSelectedPayment(payment)}>
                                                        <Eye className="h-4 w-4 ml-2" />
                                                        View
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </Tabs>

            <PaymentReviewDialog
                payment={selectedPayment}
                open={!!selectedPayment}
                onOpenChange={(open) => !open && setSelectedPayment(null)}
                onSuccess={handlePaymentUpdated}
            />
        </div>
    );
}
