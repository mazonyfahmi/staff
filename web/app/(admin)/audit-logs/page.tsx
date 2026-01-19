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
import { Badge } from "@/components/ui/badge";
import { Loader2, RefreshCw, History } from "lucide-react";
import { getAuditLogs, type AuditLog } from "@/features/audit";
import { toast } from "sonner";

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadLogs = async () => {
        setIsLoading(true);
        try {
            const data = await getAuditLogs({ limit: 100 });
            setLogs(data);
        } catch (error) {
            toast.error("Failed to load audit logs");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadLogs();
    }, []);

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getActionColor = (action: string) => {
        if (action.includes("create") || action.includes("approve")) {
            return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
        }
        if (action.includes("delete") || action.includes("reject")) {
            return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100";
        }
        if (action.includes("update")) {
            return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100";
        }
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100";
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
                    <p className="text-muted-foreground">Review system activity and changes</p>
                </div>
                <Button variant="outline" size="icon" onClick={loadLogs}>
                    <RefreshCw className="h-4 w-4" />
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity ({logs.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex h-32 items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>No audit logs found</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Action</TableHead>
                                    <TableHead>Entity</TableHead>
                                    <TableHead>User</TableHead>
                                    <TableHead>IP Address</TableHead>
                                    <TableHead>Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {logs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell>
                                            <Badge className={getActionColor(log.action)}>
                                                {log.action}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-medium">{log.entityType}</span>
                                            <br />
                                            <span className="text-xs text-muted-foreground font-mono">
                                                {log.entityId.slice(0, 8)}...
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            {log.userEmail || log.userId?.slice(0, 8) || "System"}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {log.ipAddress || "-"}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {formatDate(log.createdAt)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
