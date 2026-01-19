"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/features/auth";
import { getHealth, type HealthResponse } from "@/features/health";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";

export default function DashboardPage() {
    const { user } = useAuthStore();
    const [health, setHealth] = useState<HealthResponse | null>(null);
    const [healthError, setHealthError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchHealth() {
            try {
                const data = await getHealth();
                setHealth(data);
                setHealthError(null);
            } catch (err) {
                setHealthError("Failed to connect to API");
            }
        }
        fetchHealth();
    }, []);

    const formatUptime = (seconds: number) => {
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        if (days > 0) return `${days}d ${hours}h`;
        if (hours > 0) return `${hours}h ${mins}m`;
        return `${mins}m`;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome, {user?.email} 👋
                </p>
            </div>

            {/* Health Status */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">API Status</CardTitle>
                    <Image
                        src="/icons/pulse-2.528494.svg"
                        alt="Status"
                        width={16}
                        height={16}
                        className="h-4 w-4"
                    />
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-2">
                        {health ? (
                            <>
                                <Image
                                    src="/icons/check-circle.527633.svg"
                                    alt="Online"
                                    width={20}
                                    height={20}
                                    className="h-5 w-5"
                                />
                                <span className="text-2xl font-bold text-green-500">Online</span>
                            </>
                        ) : healthError ? (
                            <>
                                <Image
                                    src="/icons/close-circle.527651.svg"
                                    alt="offline"
                                    width={20}
                                    height={20}
                                    className="h-5 w-5"
                                />
                                <span className="text-2xl font-bold text-destructive">Offline</span>
                            </>
                        ) : (
                            <span className="text-muted-foreground">Checking...</span>
                        )}
                    </div>
                    {health && (
                        <p className="text-xs text-muted-foreground mt-1">
                            Uptime: {formatUptime(health.uptime)}
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Quick Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Users</CardTitle>
                        <Image
                            src="/icons/users-group-rounded.527963.svg"
                            alt="Users"
                            width={16}
                            height={16}
                            className="h-4 w-4"
                        />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">--</div>
                        <p className="text-xs text-muted-foreground">Coming soon</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Orders</CardTitle>
                        <Image
                            src="/icons/cart-large-2.528107.svg"
                            alt="Orders"
                            width={16}
                            height={16}
                            className="h-4 w-4"
                        />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">--</div>
                        <p className="text-xs text-muted-foreground">Coming soon</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Payments</CardTitle>
                        <Image
                            src="/icons/card-2.528091.svg"
                            alt="Payments"
                            width={16}
                            height={16}
                            className="h-4 w-4"
                        />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">--</div>
                        <p className="text-xs text-muted-foreground">Coming soon</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Documents</CardTitle>
                        <Image
                            src="/icons/documents-minimalistic.527690.svg"
                            alt="Documents"
                            width={16}
                            height={16}
                            className="h-4 w-4"
                        />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">--</div>
                        <p className="text-xs text-muted-foreground">Coming soon</p>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2 md:grid-cols-3">
                    <a
                        href="/banners"
                        className="flex items-center gap-2 p-3 rounded-lg border hover:bg-accent transition-colors"
                    >
                        <Image
                            src="/icons/gallery-wide.528286.svg"
                            alt="Banners"
                            width={20}
                            height={20}
                            className="h-5 w-5"
                        />
                        Manage Banners
                    </a>
                    <a
                        href="/services"
                        className="flex items-center gap-2 p-3 rounded-lg border hover:bg-accent transition-colors"
                    >
                        <Image
                            src="/icons/passport.528449.svg"
                            alt="Services"
                            width={20}
                            height={20}
                            className="h-5 w-5"
                        />
                        Manage Services
                    </a>
                    <a
                        href="/orders"
                        className="flex items-center gap-2 p-3 rounded-lg border hover:bg-accent transition-colors"
                    >
                        <Image
                            src="/icons/cart-large-2.528107.svg"
                            alt="Orders"
                            width={20}
                            height={20}
                            className="h-5 w-5"
                        />
                        Review Orders
                    </a>
                </CardContent>
            </Card>
        </div>
    );
}
