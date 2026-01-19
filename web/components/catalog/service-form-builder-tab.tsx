"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Plus, Trash2, Loader2, Layers, GripVertical, Copy, Rocket, AlertCircle, FileText } from "lucide-react";
import { toast } from "sonner";
import { fetchWithAuth } from "@/lib/api";

const FIELD_TYPES = [
    { value: "TEXT", label: "Text Input" },
    { value: "TEXTAREA", label: "Text Area" },
    { value: "NUMBER", label: "Number" },
    { value: "DATE", label: "Date Picker" },
    { value: "SELECT", label: "Dropdown Select" },
    { value: "CHECKBOX", label: "Checkbox" },
    { value: "RADIO", label: "Radio Buttons" },
    { value: "FILE_UPLOAD", label: "File Upload" },
    { value: "PASSPORT_SCAN", label: "Passport Scanner" },
    { value: "DATE_RANGE", label: "Date Range" },
];

interface FieldOption {
    id: string;
    label: string;
    labelAr?: string;
    value: string;
    order: number;
}

interface Field {
    id: string;
    type: string;
    key: string;
    label: string;
    labelAr?: string;
    placeholder?: string;
    required: boolean;
    helpText?: string;
    validation?: object;
    logic?: object;
    options: FieldOption[];
    order: number;
}

interface Step {
    id: string;
    title: string;
    titleAr?: string;
    description?: string;
    visibility?: object;
    isPaymentStep: boolean;
    order: number;
    fields: Field[];
}

interface FormVersion {
    id: string;
    version: number;
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    notes?: string;
    steps: Step[];
    createdAt: string;
}

interface ServiceFormBuilderTabProps {
    serviceId: string;
}

export function ServiceFormBuilderTab({ serviceId }: ServiceFormBuilderTabProps) {
    const [versions, setVersions] = useState<FormVersion[]>([]);
    const [selectedVersion, setSelectedVersion] = useState<FormVersion | null>(null);
    const [loading, setLoading] = useState(true);
    const [publishing, setPublishing] = useState(false);

    // Dialogs
    const [addStepOpen, setAddStepOpen] = useState(false);
    const [addFieldStepId, setAddFieldStepId] = useState<string | null>(null);
    const [addOptionFieldId, setAddOptionFieldId] = useState<string | null>(null);

    // New step form
    const [newStepTitle, setNewStepTitle] = useState("");
    const [newStepTitleAr, setNewStepTitleAr] = useState("");
    const [newStepIsPayment, setNewStepIsPayment] = useState(false);

    // New field form
    const [newFieldType, setNewFieldType] = useState("TEXT");
    const [newFieldKey, setNewFieldKey] = useState("");
    const [newFieldLabel, setNewFieldLabel] = useState("");
    const [newFieldRequired, setNewFieldRequired] = useState(true);

    // New option form
    const [newOptionLabel, setNewOptionLabel] = useState("");
    const [newOptionValue, setNewOptionValue] = useState("");

    useEffect(() => {
        loadVersions();
    }, [serviceId]);

    const loadVersions = async () => {
        try {
            const data = await fetchWithAuth(`/api/admin/services/${serviceId}/form/versions`);
            setVersions(data);

            // Auto-select draft or latest
            const draft = data.find((v: FormVersion) => v.status === "DRAFT");
            if (draft) {
                loadVersion(draft.id);
            } else if (data.length > 0) {
                loadVersion(data[0].id);
            } else {
                setLoading(false);
            }
        } catch (error) {
            toast.error("Failed to load form versions");
            setLoading(false);
        }
    };

    const loadVersion = async (versionId: string) => {
        setLoading(true);
        try {
            const data = await fetchWithAuth(`/api/admin/form-versions/${versionId}`);
            setSelectedVersion(data);
        } catch (error) {
            toast.error("Failed to load version");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateVersion = async (clone: boolean) => {
        try {
            const data = await fetchWithAuth(`/api/admin/services/${serviceId}/form/versions`, {
                method: "POST",
                body: JSON.stringify({ cloneFromPublished: clone }),
            });
            await loadVersions();
            loadVersion(data.id);
            toast.success(clone ? "Version cloned from published" : "New draft version created");
        } catch (error) {
            toast.error("Failed to create version");
        }
    };

    const handlePublish = async () => {
        if (!selectedVersion) return;
        setPublishing(true);
        try {
            await fetchWithAuth(`/api/admin/form-versions/${selectedVersion.id}/publish`, {
                method: "POST",
            });
            await loadVersions();
            toast.success(`Version ${selectedVersion.version} published!`);
        } catch (error: any) {
            const errors = error?.errors || [];
            if (errors.length > 0) {
                toast.error(
                    <div>
                        <p>Validation failed:</p>
                        <ul className="list-disc pl-4 mt-2">
                            {errors.map((e: string, i: number) => (
                                <li key={i}>{e}</li>
                            ))}
                        </ul>
                    </div>
                );
            } else {
                toast.error("Failed to publish");
            }
        } finally {
            setPublishing(false);
        }
    };

    const handleAddStep = async () => {
        if (!selectedVersion || !newStepTitle.trim()) return;

        try {
            await fetchWithAuth(`/api/admin/form-versions/${selectedVersion.id}/steps`, {
                method: "POST",
                body: JSON.stringify({
                    title: newStepTitle,
                    titleAr: newStepTitleAr || undefined,
                    isPaymentStep: newStepIsPayment,
                }),
            });
            await loadVersion(selectedVersion.id);
            setAddStepOpen(false);
            setNewStepTitle("");
            setNewStepTitleAr("");
            setNewStepIsPayment(false);
            toast.success("Step added");
        } catch (error) {
            toast.error("Failed to add step");
        }
    };

    const handleDeleteStep = async (stepId: string) => {
        if (!confirm("Delete this step and all its fields?")) return;

        try {
            await fetchWithAuth(`/api/admin/form-steps/${stepId}`, { method: "DELETE" });
            if (selectedVersion) await loadVersion(selectedVersion.id);
            toast.success("Step deleted");
        } catch (error) {
            toast.error("Failed to delete step");
        }
    };

    const handleAddField = async () => {
        if (!addFieldStepId || !newFieldKey.trim() || !newFieldLabel.trim()) return;

        try {
            await fetchWithAuth(`/api/admin/form-steps/${addFieldStepId}/fields`, {
                method: "POST",
                body: JSON.stringify({
                    type: newFieldType,
                    key: newFieldKey.toLowerCase().replace(/\s+/g, "_"),
                    label: newFieldLabel,
                    required: newFieldRequired,
                }),
            });
            if (selectedVersion) await loadVersion(selectedVersion.id);
            setAddFieldStepId(null);
            setNewFieldType("TEXT");
            setNewFieldKey("");
            setNewFieldLabel("");
            setNewFieldRequired(true);
            toast.success("Field added");
        } catch (error) {
            toast.error("Failed to add field");
        }
    };

    const handleDeleteField = async (fieldId: string) => {
        if (!confirm("Delete this field?")) return;

        try {
            await fetchWithAuth(`/api/admin/form-fields/${fieldId}`, { method: "DELETE" });
            if (selectedVersion) await loadVersion(selectedVersion.id);
            toast.success("Field deleted");
        } catch (error) {
            toast.error("Failed to delete field");
        }
    };

    const handleAddOption = async () => {
        if (!addOptionFieldId || !newOptionLabel.trim() || !newOptionValue.trim()) return;

        try {
            await fetchWithAuth(`/api/admin/form-fields/${addOptionFieldId}/options`, {
                method: "POST",
                body: JSON.stringify({
                    label: newOptionLabel,
                    value: newOptionValue,
                }),
            });
            if (selectedVersion) await loadVersion(selectedVersion.id);
            setAddOptionFieldId(null);
            setNewOptionLabel("");
            setNewOptionValue("");
            toast.success("Option added");
        } catch (error) {
            toast.error("Failed to add option");
        }
    };

    const handleDeleteOption = async (optionId: string) => {
        try {
            await fetchWithAuth(`/api/admin/form-options/${optionId}`, { method: "DELETE" });
            if (selectedVersion) await loadVersion(selectedVersion.id);
            toast.success("Option deleted");
        } catch (error) {
            toast.error("Failed to delete option");
        }
    };

    const isDraft = selectedVersion?.status === "DRAFT";

    if (loading && !selectedVersion) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-4">
                    {/* Version Selector - Compact */}
                    <Select
                        value={selectedVersion?.id || ""}
                        onValueChange={(id) => loadVersion(id)}
                    >
                        <SelectTrigger className="w-[140px] h-9">
                            <SelectValue placeholder="Select version" />
                        </SelectTrigger>
                        <SelectContent>
                            {versions.map((v) => (
                                <SelectItem key={v.id} value={v.id}>
                                    v{v.version} - {v.status}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <div className="flex items-center gap-2">
                        {/* Create Version Button - Compact */}
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 text-xs"
                            onClick={() => handleCreateVersion(versions.some((v) => v.status === "PUBLISHED"))}
                        >
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                            {versions.some((v) => v.status === "PUBLISHED") ? "Clone" : "New"} Draft
                        </Button>

                        {/* Publish Button */}
                        {isDraft && (
                            <Button onClick={handlePublish} disabled={publishing} size="sm" className="h-9">
                                {publishing ? (
                                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                ) : (
                                    <Rocket className="mr-1.5 h-3.5 w-3.5" />
                                )}
                                Publish
                            </Button>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {!selectedVersion ? (
                    <div className="text-center py-12 text-muted-foreground">
                        <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
                        <p>No form versions yet. Create a new draft to get started.</p>
                        <Button className="mt-4" onClick={() => handleCreateVersion(false)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Draft
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Version Info */}
                        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <Badge variant={isDraft ? "secondary" : selectedVersion.status === "PUBLISHED" ? "default" : "outline"}>
                                    {selectedVersion.status}
                                </Badge>
                                <span className="font-medium">Version {selectedVersion.version}</span>
                            </div>
                            {isDraft && (
                                <Dialog open={addStepOpen} onOpenChange={setAddStepOpen}>
                                    <DialogTrigger asChild>
                                        <Button size="sm">
                                            <Plus className="mr-1 h-4 w-4" />
                                            Add Step
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Add New Step</DialogTitle>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div className="space-y-2">
                                                <Label>Title (English)</Label>
                                                <Input
                                                    value={newStepTitle}
                                                    onChange={(e) => setNewStepTitle(e.target.value)}
                                                    placeholder="e.g., Personal Information"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Title (Arabic)</Label>
                                                <Input
                                                    value={newStepTitleAr}
                                                    onChange={(e) => setNewStepTitleAr(e.target.value)}
                                                    dir="rtl"
                                                />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <Label>Payment Step</Label>
                                                <Switch
                                                    checked={newStepIsPayment}
                                                    onCheckedChange={setNewStepIsPayment}
                                                />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setAddStepOpen(false)}>
                                                Cancel
                                            </Button>
                                            <Button onClick={handleAddStep}>Add Step</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            )}
                        </div>

                        {!isDraft && (
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    This version is {selectedVersion.status.toLowerCase()}. Create a new draft to make changes.
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* Steps */}
                        {selectedVersion.steps.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                                <Layers className="mx-auto h-12 w-12 mb-4 opacity-50" />
                                <p>No steps defined yet. Add a step to get started.</p>
                            </div>
                        ) : (
                            <Accordion type="multiple" className="space-y-3">
                                {selectedVersion.steps.map((step, stepIndex) => (
                                    <AccordionItem key={step.id} value={step.id} className="border rounded-lg">
                                        <AccordionTrigger className="px-4 hover:no-underline">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                                                    {stepIndex + 1}
                                                </div>
                                                <div className="text-left">
                                                    <div className="font-medium">{step.title}</div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {step.fields.length} fields
                                                        {step.isPaymentStep && " • Payment Step"}
                                                    </div>
                                                </div>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="px-4 pb-4">
                                            <div className="space-y-4">
                                                {/* Step Actions */}
                                                {isDraft && (
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setAddFieldStepId(step.id)}
                                                        >
                                                            <Plus className="mr-1 h-3 w-3" />
                                                            Add Field
                                                        </Button>
                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            onClick={() => handleDeleteStep(step.id)}
                                                        >
                                                            <Trash2 className="mr-1 h-3 w-3" />
                                                            Delete
                                                        </Button>
                                                    </div>
                                                )}

                                                {/* Fields */}
                                                {step.fields.length === 0 ? (
                                                    <p className="text-sm text-muted-foreground text-center py-4">
                                                        No fields in this step.
                                                    </p>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {step.fields.map((field) => (
                                                            <div
                                                                key={field.id}
                                                                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                                                                    <div>
                                                                        <div className="font-medium text-sm">
                                                                            {field.label}
                                                                        </div>
                                                                        <div className="text-xs text-muted-foreground">
                                                                            {field.type} • key: {field.key}
                                                                            {field.required && " • Required"}
                                                                            {field.options.length > 0 && ` • ${field.options.length} options`}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    {["SELECT", "RADIO", "CHECKBOX"].includes(field.type) && isDraft && (
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => setAddOptionFieldId(field.id)}
                                                                        >
                                                                            <Plus className="h-4 w-4" />
                                                                        </Button>
                                                                    )}
                                                                    {isDraft && (
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleDeleteField(field.id)}
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        )}
                    </div>
                )}
            </CardContent>

            {/* Add Field Dialog */}
            <Dialog open={!!addFieldStepId} onOpenChange={() => setAddFieldStepId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Field</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Field Type</Label>
                            <Select value={newFieldType} onValueChange={setNewFieldType}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {FIELD_TYPES.map((type) => (
                                        <SelectItem key={type.value} value={type.value}>
                                            {type.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Field Key (snake_case)</Label>
                            <Input
                                value={newFieldKey}
                                onChange={(e) => setNewFieldKey(e.target.value.replace(/\s/g, "_").toLowerCase())}
                                placeholder="e.g., passport_number"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Label</Label>
                            <Input
                                value={newFieldLabel}
                                onChange={(e) => setNewFieldLabel(e.target.value)}
                                placeholder="e.g., Passport Number"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label>Required</Label>
                            <Switch checked={newFieldRequired} onCheckedChange={setNewFieldRequired} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAddFieldStepId(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddField}>Add Field</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add Option Dialog */}
            <Dialog open={!!addOptionFieldId} onOpenChange={() => setAddOptionFieldId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Option</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Label</Label>
                            <Input
                                value={newOptionLabel}
                                onChange={(e) => setNewOptionLabel(e.target.value)}
                                placeholder="e.g., Option A"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Value</Label>
                            <Input
                                value={newOptionValue}
                                onChange={(e) => setNewOptionValue(e.target.value)}
                                placeholder="e.g., option_a"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAddOptionFieldId(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAddOption}>Add Option</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Card>
    );
}
