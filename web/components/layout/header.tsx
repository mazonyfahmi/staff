"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Sidebar } from "./sidebar";
import { cn } from "@/lib/utils";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function Header({ searchQuery, onSearchChange }: HeaderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-40",
        "flex h-16 items-center gap-3",
        "bg-background/60 backdrop-blur-2xl",
        "border-b border-border/30",
        "px-4 lg:px-6",
        "transition-all duration-300"
      )}
    >
      {/* Mobile menu */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "lg:hidden h-10 w-10 rounded-xl",
              "hover:bg-accent/80",
              "transition-all duration-200"
            )}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <Sidebar onNavigate={() => setSidebarOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex-1" />

      {/* Spacer for balance on mobile */}
      <div className="w-10 lg:hidden" />
    </header>
  );
}
