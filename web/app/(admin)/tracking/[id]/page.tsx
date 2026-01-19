"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StepEditor } from "@/components/tracking/step-editor";
import { getTemplate, updateTemplate, publishTemplate, archiveTemplate, type TrackingTemplate, type TrackingStep } from "@/features/tracking";
import { toast } from "sonner";
import { ArrowRight, Loader2, Save, Archive, Globe } from "lucide-react";
import { useRouter } from "next/navigation";

interface TemplateEditorPageProps {
    params: Promise<{ id: string }>;
}

export default function TemplateEditorPage({ params }: TemplateEditorPageProps) {
    const { id } = use(params);
    const router = useRouter();
    const [template, setTemplate] = useState<TrackingTemplate | null>(null);
    const [steps, setSteps] = useState<TrackingStep[]>([]);
    const [name, setName] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        async function load() {
            try {
                const data = await getTemplate(id);
                setTemplate(data);
                setName(data.name);
                setSteps(data.steps.sort((a, b) => a.order - b.order));
            } catch (error) {
                toast.error("Failed to load template");
                router.push("/tracking");
            } finally {
                setIsLoading(false);
            }
        }
        load();
    }, [id]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateTemplate(id, {
                name,
                steps: steps.map(s => ({
                    id: s.id.startsWith("temp-") ? undefined : s.id, // Only send ID if it's not temp
                    name: s.name,
                    nameAr: s.nameAr,
                    description: s.description,
                    order: s.order
                }))
            });
            toast.success("Changes saved");
            // Reload to get real IDs for new steps
            const updated = await getTemplate(id);
            setSteps(updated.steps.sort((a, b) => a.order - b.order));
        } catch (error) {
            toast.error("Failed to save changes");
        } finally {
            setIsSaving(false);
        }
    };

    const handlePublish = async () => {
        if (!confirm("Are you sure you want to publish this template? This will create a new version and you won't be able to edit the old steps.")) return;
        try {
            await publishTemplate(id);
            toast.success("Template published");
            const updated = await getTemplate(id);
            setTemplate(updated);
        } catch {
            toast.error("Failed to publish template");
        }
    };

    if (isLoading) return <Loader2 className="mx-auto mt-20 animate-spin" />;
    if (!template) return null;

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-4 justify-between md:items-center border-b pb-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/tracking"><ArrowRight /></Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-3">
                            {template.name}
                            <Badge variant={template.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                                {template.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                            </Badge>
                        </h1>
                        <p className="text-sm text-muted-foreground">Version {template.version}</p>
                    </div>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={handlePublish}
                        disabled={template.status === 'PUBLISHED' || isSaving}
                    >
                        <Globe className="mr-2 h-4 w-4" />
                        Publish & Use
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Changes
                    </Button>
                </div>
            </div>

            {/* Settings */}
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">Template Settings</h3>
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Template Name</label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                </div>
            </div>

            {/* Editor */}
            <div className="space-y-4">
                <h3 className="font-semibold text-lg">Flow Steps</h3>
                <p className="text-sm text-muted-foreground">
                    You can drag and drop steps to reorder them. Make sure to save changes when finished.
                </p>

                <StepEditor steps={steps} onChange={setSteps} />
            </div>
        </div>
    );
}
