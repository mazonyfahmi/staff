"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { ArrowRight, Loader2, Save, User, ShoppingCart, CreditCard } from "lucide-react";
import { getOrder, updateOrderNotes, type Order } from "@/features/orders";
import { toast } from "sonner";

interface OrderDetailsPageProps {
    params: Promise<{ id: string }>;
}

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
    const { id } = use(params);
    const [order, setOrder] = useState<Order | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [notes, setNotes] = useState("");
    const [isSavingNotes, setIsSavingNotes] = useState(false);

    useEffect(() => {
        async function loadOrder() {
            try {
                const data = await getOrder(id);
                setOrder(data);
                setNotes(data.notes || "");
            } catch (error) {
                toast.error("Failed to load order details");
            } finally {
                setIsLoading(false);
            }
        }
        loadOrder();
    }, [id]);

    const handleSaveNotes = async () => {
        if (!order) return;
        setIsSavingNotes(true);
        try {
            await updateOrderNotes(order.id, notes);
            toast.success("Notes saved");
        } catch (error) {
            toast.error("Failed to save notes");
        } finally {
            setIsSavingNotes(false);
        }
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat("ar-SA", {
            style: "currency",
            currency: "SAR",
        }).format(price);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("ar-SA", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!order) {
        return (
            <div className="text-center py-8">
                <p className="text-muted-foreground">Order not found</p>
                <Button asChild className="mt-4">
                    <Link href="/orders">Back to orders</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/orders">
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </Button>
                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold">Order #{order.id.slice(0, 8)}</h1>
                        <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        {formatDate(order.createdAt)}
                    </p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* User Info */}
                <Card>
                    <CardHeader className="flex flex-row items-center gap-2">
                        <User className="h-5 w-5" />
                        <CardTitle>Customer Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p className="font-medium">{order.user?.email || "Unknown"}</p>
                        </div>
                        {order.user?.profile && (
                            <>
                                {order.user.profile.fullNameAr && (
                                    <div>
                                        <p className="text-sm text-muted-foreground">Name</p>
                                        <p className="font-medium">{order.user.profile.fullNameAr}</p>
                                    </div>
                                )}
                                {order.user.profile.phone && (
                                    <div>
                                        <p className="text-sm text-muted-foreground">Phone</p>
                                        <p className="font-medium" dir="ltr">{order.user.profile.phone}</p>
                                    </div>
                                )}
                                {order.user.profile.nationality && (
                                    <div>
                                        <p className="text-sm text-muted-foreground">Nationality</p>
                                        <p className="font-medium">{order.user.profile.nationality}</p>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Order Items */}
                <Card>
                    <CardHeader className="flex flex-row items-center gap-2">
                        <ShoppingCart className="h-5 w-5" />
                        <CardTitle>Order Items</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {order.items && order.items.length > 0 ? (
                            <div className="space-y-3">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex justify-between">
                                        <div>
                                            <p className="font-medium">{item.serviceNameAr || item.serviceName}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {item.quantity} × {formatPrice(item.unitPrice)}
                                            </p>
                                        </div>
                                        <p className="font-medium">{formatPrice(item.totalPrice)}</p>
                                    </div>
                                ))}
                                <Separator />
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span>{formatPrice(order.totalAmount)}</span>
                                </div>
                            </div>
                        ) : (
                            <p className="text-muted-foreground">No items found</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Timeline */}
            {order.stepStatuses && order.stepStatuses.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Order Timeline</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <OrderTimeline steps={order.stepStatuses} />
                    </CardContent>
                </Card>
            )}

            {/* Admin Notes */}
            <Card>
                <CardHeader>
                    <CardTitle>Admin Notes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add internal notes about this order..."
                        rows={4}
                    />
                    <Button onClick={handleSaveNotes} disabled={isSavingNotes}>
                        {isSavingNotes ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="mr-2 h-4 w-4" />
                                Save notes
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
