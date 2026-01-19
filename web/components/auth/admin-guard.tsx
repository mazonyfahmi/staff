"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth";
import { Loader2 } from "lucide-react";

interface AdminGuardProps {
    children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
    const router = useRouter();
    const { user, isAuthenticated, isInitialized } = useAuthStore();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        if (!isInitialized) return;

        if (!isAuthenticated) {
            router.replace("/login");
            return;
        }

        if (!user?.isAdmin) {
            // Non-admin user, redirect with error
            router.replace("/login?error=unauthorized");
            return;
        }

        setIsChecking(false);
    }, [isAuthenticated, isInitialized, user, router]);

    if (!isInitialized || isChecking) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !user?.isAdmin) {
        return null;
    }

    return <>{children}</>;
}
