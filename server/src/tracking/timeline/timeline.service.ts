import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateStepStatusDto } from './dto';
import { StepStatus, OrderStatus } from '@prisma/client';
import { TemplatesService } from '../templates/templates.service';

@Injectable()
export class TimelineService {
    constructor(
        private prisma: PrismaService,
        private templatesService: TemplatesService,
    ) { }

    // Get order timeline for user
    async getOrderTimeline(orderId: string, userId?: string) {
        const where: any = { id: orderId };
        if (userId) {
            where.userId = userId;
        }

        const order = await this.prisma.order.findFirst({
            where,
            include: {
                stepStatuses: { orderBy: { stepOrder: 'asc' } },
            },
        });

        if (!order) {
            throw new NotFoundException(`Order with ID ${orderId} not found`);
        }

        return {
            orderId: order.id,
            orderStatus: order.status,
            templateId: order.templateId,
            templateVersion: order.templateVersion,
            steps: order.stepStatuses,
        };
    }

    // Apply template to order (called when payment confirmed)
    async applyTemplateToOrder(orderId: string) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { items: true },
        });

        if (!order) {
            throw new NotFoundException(`Order with ID ${orderId} not found`);
        }

        // Get first service's template or default
        const firstServiceId = order.items[0]?.serviceId;
        const template = await this.templatesService.findPublishedTemplate(firstServiceId);

        if (!template) {
            // No template found, skip tracking
            return null;
        }

        // Create step statuses from template
        const stepStatuses = template.steps.map((step) => ({
            orderId,
            stepName: step.name,
            stepNameAr: step.nameAr,
            stepOrder: step.order,
            status: StepStatus.PENDING,
        }));

        // Create all steps
        await this.prisma.orderStepStatus.createMany({
            data: stepStatuses,
        });

        // Update order with template info and move to IN_PROGRESS
        return this.prisma.order.update({
            where: { id: orderId },
            data: {
                templateId: template.id,
                templateVersion: template.version,
                status: OrderStatus.IN_PROGRESS,
            },
            include: { stepStatuses: { orderBy: { stepOrder: 'asc' } } },
        });
    }

    // Admin: Complete a step
    async completeStep(orderId: string, stepId: string) {
        const step = await this.prisma.orderStepStatus.findFirst({
            where: { id: stepId, orderId },
        });

        if (!step) {
            throw new NotFoundException(`Step not found`);
        }

        if (step.status === StepStatus.COMPLETED) {
            throw new BadRequestException('Step is already completed');
        }

        const now = new Date();
        const updateData: any = {
            status: StepStatus.COMPLETED,
            completedAt: now,
        };

        if (!step.startedAt) {
            updateData.startedAt = now;
        }

        await this.prisma.orderStepStatus.update({
            where: { id: stepId },
            data: updateData,
        });

        // Check if all steps completed
        await this.checkOrderCompletion(orderId);

        return { success: true };
    }

    // Admin: Skip a step
    async skipStep(orderId: string, stepId: string) {
        const step = await this.prisma.orderStepStatus.findFirst({
            where: { id: stepId, orderId },
        });

        if (!step) {
            throw new NotFoundException(`Step not found`);
        }

        await this.prisma.orderStepStatus.update({
            where: { id: stepId },
            data: {
                status: StepStatus.SKIPPED,
                completedAt: new Date(),
            },
        });

        // Check if all steps completed
        await this.checkOrderCompletion(orderId);

        return { success: true };
    }

    // Admin: Update step notes
    async updateStep(orderId: string, stepId: string, dto: UpdateStepStatusDto) {
        const step = await this.prisma.orderStepStatus.findFirst({
            where: { id: stepId, orderId },
        });

        if (!step) {
            throw new NotFoundException(`Step not found`);
        }

        return this.prisma.orderStepStatus.update({
            where: { id: stepId },
            data: {
                notes: dto.notes,
                startedAt: step.startedAt ?? new Date(),
                status: step.status === StepStatus.PENDING ? StepStatus.IN_PROGRESS : step.status,
            },
        });
    }

    // Check if all steps are complete
    private async checkOrderCompletion(orderId: string) {
        const pendingSteps = await this.prisma.orderStepStatus.count({
            where: {
                orderId,
                status: { in: [StepStatus.PENDING, StepStatus.IN_PROGRESS] },
            },
        });

        if (pendingSteps === 0) {
            // All steps done, mark order as completed
            await this.prisma.order.update({
                where: { id: orderId },
                data: { status: OrderStatus.COMPLETED },
            });
        }
    }
}
