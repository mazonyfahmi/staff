"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LogOut,
    Moon,
    Sun,
    Monitor,
    ChevronRight,
    ChevronLeft,
} from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
    TooltipProvider,
} from "@/components/ui/tooltip";
import { useTheme } from "next-themes";
import { useAuth } from "@/features/auth";

interface AdminSidebarProps {
    className?: string;
    isCollapsed?: boolean;
    onToggleCollapse?: () => void;
}

const navItems = [
    {
        href: "/dashboard",
        label: "Dashboard",
        iconPath: "/icons/home-smile.527750.svg",
    },
    {
        href: "/banners",
        label: "Banners",
        iconPath: "/icons/gallery-wide.528286.svg",
    },
    {
        href: "/services",
        label: "Services",
        iconPath: "/icons/passport.528449.svg",
    },
    {
        href: "/orders",
        label: "Orders",
        iconPath: "/icons/cart-large-2.528107.svg",
    },
    {
        href: "/payments",
        label: "Payments",
        iconPath: "/icons/card-2.528091.svg",
    },
    {
        href: "/tracking",
        label: "Tracking Flow",
        iconPath: "/icons/route.528562.svg",
    },
    {
        href: "/documents",
        label: "Documents",
        iconPath: "/icons/documents-minimalistic.527690.svg",
    },
    {
        href: "/chat",
        label: "Messages",
        iconPath: "/icons/chat-round-dots.528135.svg",
    },
    {
        href: "/users",
        label: "Users",
        iconPath: "/icons/users-group-rounded.527963.svg",
    },
    {
        href: "/audit-logs",
        label: "Audit Logs",
        iconPath: "/icons/history-3.528320.svg",
    },
];

export function AdminSidebar({
    className,
    isCollapsed = false,
    onToggleCollapse,
}: AdminSidebarProps) {
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const { logout, user } = useAuth();

    const cycleTheme = () => {
        if (theme === "light") {
            setTheme("dark");
        } else if (theme === "dark") {
            setTheme("system");
        } else {
            setTheme("light");
        }
    };

    const ThemeIcon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
    const themeLabel =
        theme === "dark" ? "Dark" : theme === "light" ? "Light" : "System";

    return (
        <TooltipProvider delayDuration={0}>
            <div className={cn("flex h-full flex-col bg-sidebar", className)}>
                {/* Header */}
                <div
                    className={cn(
                        "flex h-16 items-center border-b border-sidebar-border transition-all duration-300",
                        isCollapsed ? "justify-center px-2" : "justify-between px-4"
                    )}
                >
                    <Link
                        href="/dashboard"
                        className={cn(
                            "flex items-center gap-2 transition-colors hover:opacity-80",
                            isCollapsed && "justify-center"
                        )}
                    >
                        <img
                            src="/logo.svg"
                            alt="Sawa"
                            className={cn(
                                "transition-all duration-300",
                                isCollapsed ? "h-8 w-8" : "h-10 w-auto"
                            )}
                        />
                        {!isCollapsed && (
                            <span className="font-serif text-xl font-bold text-sidebar-foreground">
                                Sawa
                            </span>
                        )}
                    </Link>
                    {!isCollapsed && onToggleCollapse && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            onClick={onToggleCollapse}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 p-2 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

                        if (isCollapsed) {
                            return (
                                <Tooltip key={item.href}>
                                    <TooltipTrigger asChild>
                                        <Link
                                            href={item.href}
                                            className={cn(
                                                "flex h-10 w-full items-center justify-center rounded-lg transition-colors",
                                                isActive
                                                    ? "bg-primary text-primary-foreground"
                                                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                                            )}
                                        >
                                            <Image
                                                src={item.iconPath}
                                                alt={item.label}
                                                width={24}
                                                height={24}
                                                className="h-6 w-6"
                                            />
                                        </Link>
                                    </TooltipTrigger>
                                    <TooltipContent side="right">{item.label}</TooltipContent>
                                </Tooltip>
                            );
                        }

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex h-10 items-center gap-3 rounded-lg px-3 transition-colors",
                                    isActive
                                        ? "bg-primary text-primary-foreground"
                                        : "text-sidebar-foreground hover:bg-sidebar-accent"
                                )}
                            >
                                <Image
                                    src={item.iconPath}
                                    alt={item.label}
                                    width={24}
                                    height={24}
                                    className="h-6 w-6"
                                />
                                <span className="text-sm font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <Separator className="bg-sidebar-border" />

                {/* Footer */}
                <div className="p-2">
                    {/* Theme Toggle */}
                    {isCollapsed ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="w-full h-10"
                                    onClick={cycleTheme}
                                >
                                    <ThemeIcon className="h-5 w-5" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="right">{themeLabel}</TooltipContent>
                        </Tooltip>
                    ) : (
                        <Button
                            variant="ghost"
                            className="w-full justify-start gap-3 h-10"
                            onClick={cycleTheme}
                        >
                            <ThemeIcon className="h-5 w-5" />
                            <span className="text-sm">{themeLabel}</span>
                        </Button>
                    )}

                    {/* User Info & Logout */}
                    {!isCollapsed && user && (
                        <div className="mt-2 rounded-lg bg-sidebar-accent p-3">
                            <div className="flex items-center justify-between">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-sidebar-foreground">
                                        {user.email}
                                    </p>
                                    <p className="text-xs text-muted-foreground">Administrator</p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 shrink-0"
                                    onClick={() => logout()}
                                >
                                    <LogOut className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}

                    {isCollapsed && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="w-full h-10 text-destructive hover:text-destructive"
                                    onClick={() => logout()}
                                >
                                    <LogOut className="h-5 w-5" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="right">Logout</TooltipContent>
                        </Tooltip>
                    )}

                    {/* Expand button */}
                    {isCollapsed && onToggleCollapse && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="w-full h-10 mt-1"
                            onClick={onToggleCollapse}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </div>
        </TooltipProvider>
    );
}
