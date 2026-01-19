"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminGuard } from "@/components/auth/admin-guard";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface AdminLayoutProps {
    children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    return (
        <AdminGuard>
            <div className="flex h-screen bg-background">
                {/* Desktop Sidebar */}
                <aside
                    className={cn(
                        "hidden lg:flex h-full border-r border-border transition-all duration-300",
                        isCollapsed ? "w-16" : "w-64"
                    )}
                >
                    <AdminSidebar
                        className="w-full"
                        isCollapsed={isCollapsed}
                        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
                    />
                </aside>

                {/* Mobile Header + Content */}
                <div className="flex flex-1 flex-col overflow-hidden">
                    {/* Mobile Header */}
                    <header className="flex lg:hidden h-14 items-center gap-4 border-b border-border bg-background px-4">
                        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-64 p-0">
                                <AdminSidebar className="w-full" />
                            </SheetContent>
                        </Sheet>
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                                S
                            </div>
                            <span className="font-serif text-lg font-bold">Sawa</span>
                        </div>
                    </header>

                    {/* Main Content */}
                    <main className="flex-1 overflow-y-auto">
                        <div className="container mx-auto max-w-7xl p-4 md:p-6 lg:p-8">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </AdminGuard>
    );
}
