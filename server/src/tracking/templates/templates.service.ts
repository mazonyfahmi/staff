import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTemplateDto, UpdateTemplateDto } from './dto';
import { TemplateStatus } from '@prisma/client';

@Injectable()
export class TemplatesService {
    constructor(private prisma: PrismaService) { }

    async findAll(status?: TemplateStatus) {
        const where: any = {};
        if (status) {
            where.status = status;
        }

        return this.prisma.trackingFlowTemplate.findMany({
            where,
            include: {
                steps: { orderBy: { order: 'asc' } },
                service: { select: { id: true, name: true, nameAr: true } },
            },
            orderBy: [{ name: 'asc' }, { version: 'desc' }],
        });
    }

    async findOne(id: string) {
        const template = await this.prisma.trackingFlowTemplate.findUnique({
            where: { id },
            include: {
                steps: { orderBy: { order: 'asc' } },
                service: { select: { id: true, name: true, nameAr: true } },
            },
        });

        if (!template) {
            throw new NotFoundException(`Template with ID ${id} not found`);
        }

        return template;
    }

    async create(dto: CreateTemplateDto) {
        // Check if name already exists
        const existing = await this.prisma.trackingFlowTemplate.findFirst({
            where: { name: dto.name },
        });

        if (existing) {
            throw new BadRequestException(`Template with name "${dto.name}" already exists`);
        }

        return this.prisma.trackingFlowTemplate.create({
            data: {
                name: dto.name,
                nameAr: dto.nameAr,
                description: dto.description,
                serviceId: dto.serviceId,
                version: 1,
                status: TemplateStatus.DRAFT,
                steps: {
                    create: dto.steps.map((step) => ({
                        name: step.name,
                        nameAr: step.nameAr,
                        description: step.description,
                        descriptionAr: step.descriptionAr,
                        order: step.order,
                        estimatedHours: step.estimatedHours,
                        isMandatory: step.isMandatory ?? true,
                    })),
                },
            },
            include: { steps: { orderBy: { order: 'asc' } } },
        });
    }

    async update(id: string, dto: UpdateTemplateDto) {
        const template = await this.findOne(id);

        // If published, create new version
        if (template.status === TemplateStatus.PUBLISHED) {
            return this.createNewVersion(template.name, dto);
        }

        // Update in place for DRAFT
        // Delete old steps and recreate
        if (dto.steps) {
            await this.prisma.trackingStep.deleteMany({
                where: { templateId: id },
            });
        }

        return this.prisma.trackingFlowTemplate.update({
            where: { id },
            data: {
                name: dto.name,
                nameAr: dto.nameAr,
                description: dto.description,
                serviceId: dto.serviceId,
                steps: dto.steps
                    ? {
                        create: dto.steps.map((step) => ({
                            name: step.name,
                            nameAr: step.nameAr,
                            description: step.description,
                            descriptionAr: step.descriptionAr,
                            order: step.order,
                            estimatedHours: step.estimatedHours,
                            isMandatory: step.isMandatory ?? true,
                        })),
                    }
                    : undefined,
            },
            include: { steps: { orderBy: { order: 'asc' } } },
        });
    }

    private async createNewVersion(name: string, dto: UpdateTemplateDto) {
        // Find highest version
        const latest = await this.prisma.trackingFlowTemplate.findFirst({
            where: { name },
            orderBy: { version: 'desc' },
        });

        const newVersion = (latest?.version ?? 0) + 1;

        return this.prisma.trackingFlowTemplate.create({
            data: {
                name: dto.name || name,
                nameAr: dto.nameAr,
                description: dto.description,
                serviceId: dto.serviceId,
                version: newVersion,
                status: TemplateStatus.DRAFT,
                steps: dto.steps
                    ? {
                        create: dto.steps.map((step) => ({
                            name: step.name,
                            nameAr: step.nameAr,
                            description: step.description,
                            descriptionAr: step.descriptionAr,
                            order: step.order,
                            estimatedHours: step.estimatedHours,
                            isMandatory: step.isMandatory ?? true,
                        })),
                    }
                    : undefined,
            },
            include: { steps: { orderBy: { order: 'asc' } } },
        });
    }

    async publish(id: string) {
        const template = await this.findOne(id);

        if (template.status === TemplateStatus.PUBLISHED) {
            throw new BadRequestException('Template is already published');
        }

        if (template.steps.length === 0) {
            throw new BadRequestException('Cannot publish template without steps');
        }

        // Archive previous versions
        await this.prisma.trackingFlowTemplate.updateMany({
            where: {
                name: template.name,
                status: TemplateStatus.PUBLISHED,
            },
            data: { status: TemplateStatus.ARCHIVED },
        });

        return this.prisma.trackingFlowTemplate.update({
            where: { id },
            data: {
                status: TemplateStatus.PUBLISHED,
                publishedAt: new Date(),
            },
            include: { steps: { orderBy: { order: 'asc' } } },
        });
    }

    async archive(id: string) {
        const template = await this.findOne(id);

        return this.prisma.trackingFlowTemplate.update({
            where: { id },
            data: { status: TemplateStatus.ARCHIVED },
        });
    }

    // Find applicable template for an order
    async findPublishedTemplate(serviceId?: string) {
        // First try service-specific template
        if (serviceId) {
            const serviceTemplate = await this.prisma.trackingFlowTemplate.findFirst({
                where: {
                    serviceId,
                    status: TemplateStatus.PUBLISHED,
                },
                include: { steps: { orderBy: { order: 'asc' } } },
                orderBy: { version: 'desc' },
            });

            if (serviceTemplate) return serviceTemplate;
        }

        // Fall back to default template (no service)
        return this.prisma.trackingFlowTemplate.findFirst({
            where: {
                serviceId: null,
                status: TemplateStatus.PUBLISHED,
            },
            include: { steps: { orderBy: { order: 'asc' } } },
            orderBy: { version: 'desc' },
        });
    }
}
