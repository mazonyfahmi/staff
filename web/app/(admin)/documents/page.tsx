"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentStatusBadge } from "@/components/documents/document-status-badge";
import { Loader2, RefreshCw, Eye, FileText } from "lucide-react";
import { getDocuments, type OrderDocument, type DocumentStatus } from "@/features/documents";
import { toast } from "sonner";

export default function DocumentsPage() {
    const [documents, setDocuments] = useState<OrderDocument[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"UPLOADED" | "ALL">("UPLOADED");

    const loadDocuments = async () => {
        setIsLoading(true);
        try {
            const params: any = {};
            if (activeTab !== "ALL") params.status = activeTab;

            const data = await getDocuments(params);
            setDocuments(data);
        } catch (error) {
            toast.error("Failed to load documents");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadDocuments();
    }, [activeTab]);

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
                    <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
                    <p className="text-muted-foreground">Review and manage customer documents</p>
                </div>
                <Button variant="outline" size="icon" onClick={loadDocuments}>
                    <RefreshCw className="h-4 w-4" />
                </Button>
            </div>

            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "UPLOADED" | "ALL")} className="space-y-4">
                <TabsList>
                    <TabsTrigger value="UPLOADED">Pending Review</TabsTrigger>
                    <TabsTrigger value="ALL">All Documents</TabsTrigger>
                </TabsList>

                <Card>
                    <CardContent className="pt-6">
                        {isLoading ? (
                            <div className="flex h-32 items-center justify-center">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : documents.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No documents found</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Document Type</TableHead>
                                        <TableHead>Order #</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="w-[100px]">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {documents.map((doc) => (
                                        <TableRow key={doc.id}>
                                            <TableCell className="font-medium">
                                                {doc.documentType.name}
                                            </TableCell>
                                            <TableCell className="font-mono text-sm">
                                                {doc.orderId.slice(0, 8)}...
                                            </TableCell>
                                            <TableCell>
                                                {doc.order.user?.email || "Unknown"}
                                            </TableCell>
                                            <TableCell>
                                                <DocumentStatusBadge status={doc.status} />
                                            </TableCell>
                                            <TableCell>
                                                {formatDate(doc.createdAt)}
                                            </TableCell>
                                            <TableCell>
                                                {doc.fileUrl ? (
                                                    <Button size="sm" variant="ghost" asChild>
                                                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                                                            <Eye className="h-4 w-4 mr-2" />
                                                            View
                                                        </a>
                                                    </Button>
                                                ) : (
                                                    <span className="text-muted-foreground text-sm">No file</span>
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
        </div>
    );
}
