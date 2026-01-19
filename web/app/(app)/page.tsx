"use client";

import { Header } from "@/components/layout";
import { useState } from "react";

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen flex flex-col">
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <div className="flex-1 p-4 lg:p-6 flex flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold tracking-tight mb-2">Welcome to Anchor</h1>
        <p className="text-muted-foreground max-w-md">
          This is a general template. The notes functionality has been removed.
        </p>
      </div>
    </div>
  );
}

