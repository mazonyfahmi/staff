import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { FormVersionStatus } from '@prisma/client';
import {
    CreateVersionDto,
    UpdateVersionDto,
    CreateStepDto,
    UpdateStepDto,
    CreateFieldDto,
    UpdateFieldDto,
    CreateOptionDto,
    UpdateOptionDto,
} from './dto';

@Injectable()
export class FormBuilderService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly auditService: AuditService,
    ) { }

    // ============================================================
    // FORM & VERSIONS
    // ============================================================

    async getOrCreateForm(serviceId: string) {
        const service = await this.prisma.service.findUnique({
            where: { id: serviceId },
        });
        if (!service) {
            throw new NotFoundException(`Service ${serviceId} not found`);
        }

        let form = await this.prisma.serviceForm.findUnique({
            where: { serviceId },
            include: {
                publishedVersion: {
                    include: {
                        steps: {
                            orderBy: { order: 'asc' },
                            include: {
                                fields: {
                                    orderBy: { order: 'asc' },
                                    include: { options: { orderBy: { order: 'asc' } } },
                                },
                            },
                        },
                    },
                },
                versions: {
                    orderBy: { version: 'desc' },
                    select: { id: true, version: true, status: true, createdAt: true },
                },
            },
        });

        if (!form) {
            form = await this.prisma.serviceForm.create({
                data: { serviceId },
                include: {
                    publishedVersion: {
                        include: {
                            steps: {
                                orderBy: { order: 'asc' },
                                include: {
                                    fields: {
                                        orderBy: { order: 'asc' },
                                        include: { options: { orderBy: { order: 'asc' } } },
                                    },
                                },
                            },
                        },
                    },
                    versions: {
                        orderBy: { version: 'desc' },
                        select: { id: true, version: true, status: true, createdAt: true },
                    },
                },
            });
        }

        return form;
    }

    async getVersions(serviceId: string) {
        const form = await this.getOrCreateForm(serviceId);
        return this.prisma.serviceFormVersion.findMany({
            where: { formId: form.id },
            orderBy: { version: 'desc' },
            include: {
                _count: { select: { steps: true } },
            },
        });
    }

    async getVersion(versionId: string) {
        const version = await this.prisma.serviceFormVersion.findUnique({
            where: { id: versionId },
            include: {
                steps: {
                    orderBy: { order: 'asc' },
                    include: {
                        fields: {
                            orderBy: { order: 'asc' },
                            include: { options: { orderBy: { order: 'asc' } } },
                        },
                    },
                },
            },
        });

        if (!version) {
            throw new NotFoundException(`Version ${versionId} not found`);
        }

        return version;
    }

    async createVersion(serviceId: string, dto: CreateVersionDto) {
        const form = await this.getOrCreateForm(serviceId);

        // Calculate next version number
        const maxVersion = await this.prisma.serviceFormVersion.aggregate({
            where: { formId: form.id },
            _max: { version: true },
        });
        const nextVersion = (maxVersion._max.version ?? 0) + 1;

        // If cloning from published, copy steps and fields
        let stepsData: any[] = [];
        if (dto.cloneFromPublished && form.publishedVersionId) {
            const published = await this.getVersion(form.publishedVersionId);
            stepsData = published.steps.map((step) => ({
                title: step.title,
                titleAr: step.titleAr,
                description: step.description,
                order: step.order,
                visibility: step.visibility,
                isPaymentStep: step.isPaymentStep,
                fields: {
                    create: step.fields.map((field) => ({
                        type: field.type,
                        key: field.key,
                        label: field.label,
                        labelAr: field.labelAr,
                        placeholder: field.placeholder,
                        required: field.required,
                        order: field.order,
                        helpText: field.helpText,
                        helpTextAr: field.helpTextAr,
                        defaultValue: field.defaultValue,
                        validation: field.validation,
                        logic: field.logic,
                        options: {
                            create: field.options.map((opt) => ({
                                label: opt.label,
                                labelAr: opt.labelAr,
                                value: opt.value,
                                order: opt.order,
                            })),
                        },
                    })),
                },
            }));
        }

        const version = await this.prisma.serviceFormVersion.create({
            data: {
                formId: form.id,
                version: nextVersion,
                notes: dto.notes,
                steps: { create: stepsData },
            },
            include: {
                steps: {
                    include: { fields: { include: { options: true } } },
                },
            },
        });

        await this.auditService.log({
            action: 'form.version.create',
            entityType: 'serviceFormVersion',
            entityId: version.id,
            metadata: { serviceId, version: nextVersion, cloned: !!dto.cloneFromPublished },
        });

        return version;
    }

    async updateVersion(versionId: string, dto: UpdateVersionDto) {
        const version = await this.prisma.serviceFormVersion.findUnique({
            where: { id: versionId },
        });

        if (!version) {
            throw new NotFoundException(`Version ${versionId} not found`);
        }

        if (version.status !== FormVersionStatus.DRAFT) {
            throw new BadRequestException('Only DRAFT versions can be updated');
        }

        return this.prisma.serviceFormVersion.update({
            where: { id: versionId },
            data: { notes: dto.notes },
        });
    }

    async publishVersion(versionId: string) {
        const version = await this.prisma.serviceFormVersion.findUnique({
            where: { id: versionId },
            include: {
                form: true,
                steps: { include: { fields: true } },
            },
        });

        if (!version) {
            throw new NotFoundException(`Version ${versionId} not found`);
        }

        if (version.status !== FormVersionStatus.DRAFT) {
            throw new BadRequestException('Only DRAFT versions can be published');
        }

        // Validate before publishing
        const errors = this.validateVersion(version);
        if (errors.length > 0) {
            throw new BadRequestException({ message: 'Validation failed', errors });
        }

        // Archive previous published version
        if (version.form.publishedVersionId) {
            await this.prisma.serviceFormVersion.update({
                where: { id: version.form.publishedVersionId },
                data: { status: FormVersionStatus.ARCHIVED },
            });
        }

        // Publish this version
        await this.prisma.$transaction([
            this.prisma.serviceFormVersion.update({
                where: { id: versionId },
                data: { status: FormVersionStatus.PUBLISHED },
            }),
            this.prisma.serviceForm.update({
                where: { id: version.formId },
                data: { publishedVersionId: versionId },
            }),
        ]);

        await this.auditService.log({
            action: 'form.version.publish',
            entityType: 'serviceFormVersion',
            entityId: versionId,
            metadata: { version: version.version },
        });

        return { success: true, message: `Version ${version.version} published` };
    }

    private validateVersion(version: any): string[] {
        const errors: string[] = [];

        if (version.steps.length === 0) {
            errors.push('Form must have at least one step');
        }

        const allKeys = new Set<string>();
        for (const step of version.steps) {
            if (!step.title) {
                errors.push(`Step at order ${step.order} is missing a title`);
            }
            for (const field of step.fields) {
                if (!field.key || !field.label) {
                    errors.push(`Field in step "${step.title}" is missing key or label`);
                }
                if (allKeys.has(field.key)) {
                    errors.push(`Duplicate field key: ${field.key}`);
                }
                allKeys.add(field.key);
            }
        }

        return errors;
    }

    async deleteVersion(versionId: string) {
        const version = await this.prisma.serviceFormVersion.findUnique({
            where: { id: versionId },
        });

        if (!version) {
            throw new NotFoundException(`Version ${versionId} not found`);
        }

        if (version.status === FormVersionStatus.PUBLISHED) {
            throw new BadRequestException('Cannot delete published version');
        }

        await this.prisma.serviceFormVersion.delete({ where: { id: versionId } });

        await this.auditService.log({
            action: 'form.version.delete',
            entityType: 'serviceFormVersion',
            entityId: versionId,
        });

        return { success: true };
    }

    // ============================================================
    // STEPS
    // ============================================================

    async addStep(versionId: string, dto: CreateStepDto) {
        const version = await this.ensureDraftVersion(versionId);

        const maxOrder = await this.prisma.serviceFormStep.aggregate({
            where: { versionId },
            _max: { order: true },
        });
        const nextOrder = (maxOrder._max.order ?? -1) + 1;

        const step = await this.prisma.serviceFormStep.create({
            data: {
                versionId,
                title: dto.title,
                titleAr: dto.titleAr,
                description: dto.description,
                visibility: dto.visibility,
                isPaymentStep: dto.isPaymentStep ?? false,
                order: nextOrder,
            },
            include: { fields: true },
        });

        await this.auditService.log({
            action: 'form.step.create',
            entityType: 'serviceFormStep',
            entityId: step.id,
            metadata: { versionId, title: dto.title },
        });

        return step;
    }

    async updateStep(stepId: string, dto: UpdateStepDto) {
        const step = await this.prisma.serviceFormStep.findUnique({
            where: { id: stepId },
            include: { version: true },
        });

        if (!step) {
            throw new NotFoundException(`Step ${stepId} not found`);
        }

        await this.ensureDraftVersion(step.versionId);

        return this.prisma.serviceFormStep.update({
            where: { id: stepId },
            data: {
                title: dto.title,
                titleAr: dto.titleAr,
                description: dto.description,
                visibility: dto.visibility,
                isPaymentStep: dto.isPaymentStep,
            },
            include: { fields: { include: { options: true } } },
        });
    }

    async deleteStep(stepId: string) {
        const step = await this.prisma.serviceFormStep.findUnique({
            where: { id: stepId },
        });

        if (!step) {
            throw new NotFoundException(`Step ${stepId} not found`);
        }

        await this.ensureDraftVersion(step.versionId);
        await this.prisma.serviceFormStep.delete({ where: { id: stepId } });

        await this.auditService.log({
            action: 'form.step.delete',
            entityType: 'serviceFormStep',
            entityId: stepId,
        });

        return { success: true };
    }

    async reorderSteps(versionId: string, orderedIds: string[]) {
        await this.ensureDraftVersion(versionId);

        await this.prisma.$transaction(
            orderedIds.map((id, index) =>
                this.prisma.serviceFormStep.update({
                    where: { id },
                    data: { order: index },
                }),
            ),
        );

        return this.getVersion(versionId);
    }

    // ============================================================
    // FIELDS
    // ============================================================

    async addField(stepId: string, dto: CreateFieldDto) {
        const step = await this.prisma.serviceFormStep.findUnique({
            where: { id: stepId },
        });

        if (!step) {
            throw new NotFoundException(`Step ${stepId} not found`);
        }

        await this.ensureDraftVersion(step.versionId);

        const maxOrder = await this.prisma.serviceFormField.aggregate({
            where: { stepId },
            _max: { order: true },
        });
        const nextOrder = (maxOrder._max.order ?? -1) + 1;

        const field = await this.prisma.serviceFormField.create({
            data: {
                stepId,
                type: dto.type,
                key: dto.key,
                label: dto.label,
                labelAr: dto.labelAr,
                placeholder: dto.placeholder,
                required: dto.required ?? true,
                helpText: dto.helpText,
                helpTextAr: dto.helpTextAr,
                defaultValue: dto.defaultValue,
                validation: dto.validation,
                logic: dto.logic,
                order: nextOrder,
            },
            include: { options: true },
        });

        await this.auditService.log({
            action: 'form.field.create',
            entityType: 'serviceFormField',
            entityId: field.id,
            metadata: { stepId, type: dto.type, key: dto.key },
        });

        return field;
    }

    async updateField(fieldId: string, dto: UpdateFieldDto) {
        const field = await this.prisma.serviceFormField.findUnique({
            where: { id: fieldId },
            include: { step: true },
        });

        if (!field) {
            throw new NotFoundException(`Field ${fieldId} not found`);
        }

        await this.ensureDraftVersion(field.step.versionId);

        return this.prisma.serviceFormField.update({
            where: { id: fieldId },
            data: {
                type: dto.type,
                key: dto.key,
                label: dto.label,
                labelAr: dto.labelAr,
                placeholder: dto.placeholder,
                required: dto.required,
                helpText: dto.helpText,
                helpTextAr: dto.helpTextAr,
                defaultValue: dto.defaultValue,
                validation: dto.validation,
                logic: dto.logic,
            },
            include: { options: true },
        });
    }

    async deleteField(fieldId: string) {
        const field = await this.prisma.serviceFormField.findUnique({
            where: { id: fieldId },
            include: { step: true },
        });

        if (!field) {
            throw new NotFoundException(`Field ${fieldId} not found`);
        }

        await this.ensureDraftVersion(field.step.versionId);
        await this.prisma.serviceFormField.delete({ where: { id: fieldId } });

        await this.auditService.log({
            action: 'form.field.delete',
            entityType: 'serviceFormField',
            entityId: fieldId,
        });

        return { success: true };
    }

    async reorderFields(stepId: string, orderedIds: string[]) {
        const step = await this.prisma.serviceFormStep.findUnique({
            where: { id: stepId },
        });

        if (!step) {
            throw new NotFoundException(`Step ${stepId} not found`);
        }

        await this.ensureDraftVersion(step.versionId);

        await this.prisma.$transaction(
            orderedIds.map((id, index) =>
                this.prisma.serviceFormField.update({
                    where: { id },
                    data: { order: index },
                }),
            ),
        );

        return this.prisma.serviceFormStep.findUnique({
            where: { id: stepId },
            include: { fields: { orderBy: { order: 'asc' }, include: { options: true } } },
        });
    }

    // ============================================================
    // OPTIONS
    // ============================================================

    async addOption(fieldId: string, dto: CreateOptionDto) {
        const field = await this.prisma.serviceFormField.findUnique({
            where: { id: fieldId },
            include: { step: true },
        });

        if (!field) {
            throw new NotFoundException(`Field ${fieldId} not found`);
        }

        await this.ensureDraftVersion(field.step.versionId);

        const maxOrder = await this.prisma.serviceFormFieldOption.aggregate({
            where: { fieldId },
            _max: { order: true },
        });
        const nextOrder = (maxOrder._max.order ?? -1) + 1;

        return this.prisma.serviceFormFieldOption.create({
            data: {
                fieldId,
                label: dto.label,
                labelAr: dto.labelAr,
                value: dto.value,
                order: nextOrder,
            },
        });
    }

    async updateOption(optionId: string, dto: UpdateOptionDto) {
        const option = await this.prisma.serviceFormFieldOption.findUnique({
            where: { id: optionId },
            include: { field: { include: { step: true } } },
        });

        if (!option) {
            throw new NotFoundException(`Option ${optionId} not found`);
        }

        await this.ensureDraftVersion(option.field.step.versionId);

        return this.prisma.serviceFormFieldOption.update({
            where: { id: optionId },
            data: {
                label: dto.label,
                labelAr: dto.labelAr,
                value: dto.value,
            },
        });
    }

    async deleteOption(optionId: string) {
        const option = await this.prisma.serviceFormFieldOption.findUnique({
            where: { id: optionId },
            include: { field: { include: { step: true } } },
        });

        if (!option) {
            throw new NotFoundException(`Option ${optionId} not found`);
        }

        await this.ensureDraftVersion(option.field.step.versionId);
        await this.prisma.serviceFormFieldOption.delete({ where: { id: optionId } });

        return { success: true };
    }

    // ============================================================
    // HELPERS
    // ============================================================

    private async ensureDraftVersion(versionId: string) {
        const version = await this.prisma.serviceFormVersion.findUnique({
            where: { id: versionId },
        });

        if (!version) {
            throw new NotFoundException(`Version ${versionId} not found`);
        }

        if (version.status !== FormVersionStatus.DRAFT) {
            throw new BadRequestException('Cannot modify non-DRAFT version');
        }

        return version;
    }

    // ============================================================
    // PUBLIC API (for mobile/web)
    // ============================================================

    async getPublishedForm(serviceId: string) {
        const form = await this.prisma.serviceForm.findUnique({
            where: { serviceId },
            include: {
                publishedVersion: {
                    include: {
                        steps: {
                            orderBy: { order: 'asc' },
                            include: {
                                fields: {
                                    orderBy: { order: 'asc' },
                                    include: { options: { orderBy: { order: 'asc' } } },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!form?.publishedVersion) {
            throw new NotFoundException('No published form for this service');
        }

        return form.publishedVersion;
    }
}
