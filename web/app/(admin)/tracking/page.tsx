"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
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
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, ArrowRight, Activity, GitCommit } from "lucide-react";
import { getTemplates, createTemplate, type TrackingTemplate } from "@/features/tracking";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function TrackingPage() {
    const [templates, setTemplates] = useState<TrackingTemplate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newTemplateName, setNewTemplateName] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const router = useRouter();

    const loadTemplates = async () => {
        try {
            const data = await getTemplates();
            setTemplates(data);
        } catch (error) {
            toast.error("Failed to load tracking templates");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadTemplates();
    }, []);

    const handleCreate = async () => {
        if (!newTemplateName.trim()) return;
        setIsCreating(true);
        try {
            const newTemplate = await createTemplate({
                name: newTemplateName,
                steps: [
                    { name: "Submission", nameAr: "تقديم الطلب", order: 1 }
                ]
            });
            toast.success("Template created successfully");
            router.push(`/tracking/${newTemplate.id}`);
        } catch (error) {
            toast.error("Failed to create template");
            setIsCreating(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Tracking Flows</h1>
                    <p className="text-muted-foreground">Create and manage order tracking templates</p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            New Template
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Tracking Template</DialogTitle>
                        </DialogHeader>
                        <div className="py-4">
                            <label className="text-sm font-medium mb-2 block">Template Name</label>
                            <Input
                                placeholder="e.g. Tourist Visa Flow"
                                value={newTemplateName}
                                onChange={(e) => setNewTemplateName(e.target.value)}
                            />
                        </div>
                        <DialogFooter>
                            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleCreate} disabled={!newTemplateName || isCreating}>
                                {isCreating ? <Loader2 className="animate-spin" /> : "Create"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardContent className="pt-6">
                    {isLoading ? (
                        <div className="flex h-32 items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : templates.length === 0 ? (
                        <div className="text-center py-12">
                            <GitCommit className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-medium">No Templates</h3>
                            <p className="text-muted-foreground mb-4">Start by creating a new tracking template for your services</p>
                            <Button onClick={() => setIsDialogOpen(true)} variant="outline">
                                Create New Template
                            </Button>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {templates.map((template) => (
                                <Link key={template.id} href={`/tracking/${template.id}`}>
                                    <Card className="hover:border-primary transition-colors cursor-pointer h-full">
                                        <CardHeader className="pb-2">
                                            <div className="flex justify-between items-start">
                                                <CardTitle className="text-lg">{template.name}</CardTitle>
                                                <Badge variant={template.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                                                    {template.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-sm text-muted-foreground mb-2">
                                                {template.steps.length} steps
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                Last updated: {new Date(template.updatedAt).toLocaleDateString('en-US')}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
