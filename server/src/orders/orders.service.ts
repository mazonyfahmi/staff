import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateOrderDto, UpdateOrderDto, AddOrderItemDto } from './dto';
import { OrderStatus } from '@prisma/client';
import { Prisma } from '@prisma/client';

// State machine transitions
const STATE_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    DRAFT: [OrderStatus.SUBMITTED],
    SUBMITTED: [OrderStatus.PAYMENT_REQUIRED, OrderStatus.CANCELLED],
    PAYMENT_REQUIRED: [OrderStatus.PAYMENT_UNDER_REVIEW, OrderStatus.CANCELLED],
    PAYMENT_UNDER_REVIEW: [OrderStatus.PAYMENT_CONFIRMED, OrderStatus.PAYMENT_REJECTED],
    PAYMENT_REJECTED: [OrderStatus.PAYMENT_UNDER_REVIEW, OrderStatus.CANCELLED],
    PAYMENT_CONFIRMED: [OrderStatus.IN_PROGRESS, OrderStatus.CANCELLED],
    IN_PROGRESS: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
    COMPLETED: [],
    CANCELLED: [],
};

@Injectable()
export class OrdersService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // ========== USER OPERATIONS ==========

    async create(userId: string, dto: CreateOrderDto) {
        const order = await this.prisma.order.create({
            data: {
                userId,
                notes: dto.notes,
                status: OrderStatus.DRAFT,
            },
            include: { items: true },
        });

        await this.auditService.log({
            userId,
            action: 'order.create',
            entityType: 'order',
            entityId: order.id,
            metadata: { status: 'DRAFT' },
        });

        return order;
    }

    async findAllByUser(userId: string) {
        return this.prisma.order.findMany({
            where: { userId },
            include: {
                items: {
                    include: { service: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string, userId?: string) {
        const where: any = { id };
        if (userId) {
            where.userId = userId;
        }

        const order = await this.prisma.order.findFirst({
            where,
            include: {
                items: {
                    include: { service: true },
                },
                user: {
                    select: {
                        id: true,
                        email: true,
                        profile: true,
                    },
                },
            },
        });

        if (!order) {
            throw new NotFoundException(`Order with ID ${id} not found`);
        }

        return order;
    }

    async update(id: string, userId: string, dto: UpdateOrderDto) {
        const order = await this.findOne(id, userId);

        if (order.status !== OrderStatus.DRAFT) {
            throw new BadRequestException('Can only update orders in DRAFT status');
        }

        return this.prisma.order.update({
            where: { id },
            data: dto,
            include: { items: true },
        });
    }

    async addItem(orderId: string, userId: string, dto: AddOrderItemDto) {
        const order = await this.findOne(orderId, userId);

        if (order.status !== OrderStatus.DRAFT) {
            throw new BadRequestException('Can only add items to orders in DRAFT status');
        }

        // Get service
        const service = await this.prisma.service.findUnique({
            where: { id: dto.serviceId },
        });

        if (!service) {
            throw new NotFoundException(`Service with ID ${dto.serviceId} not found`);
        }

        if (!service.isActive) {
            throw new BadRequestException('Service is not available');
        }

        const quantity = dto.quantity || 1;
        const unitPrice = service.price;
        const total = unitPrice.mul(quantity);

        // Create order item
        const item = await this.prisma.orderItem.create({
            data: {
                orderId,
                serviceId: dto.serviceId,
                quantity,
                unitPrice,
                total,
                serviceName: service.name,
                serviceNameAr: service.nameAr,
            },
            include: { service: true },
        });

        // Recalculate order totals
        await this.recalculateTotals(orderId);

        return item;
    }

    async removeItem(orderId: string, itemId: string, userId: string) {
        const order = await this.findOne(orderId, userId);

        if (order.status !== OrderStatus.DRAFT) {
            throw new BadRequestException('Can only remove items from orders in DRAFT status');
        }

        const item = await this.prisma.orderItem.findFirst({
            where: { id: itemId, orderId },
        });

        if (!item) {
            throw new NotFoundException(`Item with ID ${itemId} not found in order`);
        }

        await this.prisma.orderItem.delete({ where: { id: itemId } });

        // Recalculate order totals
        await this.recalculateTotals(orderId);

        return { success: true };
    }

    async submit(id: string, userId: string) {
        const order = await this.findOne(id, userId);

        if (order.status !== OrderStatus.DRAFT) {
            throw new BadRequestException('Can only submit orders in DRAFT status');
        }

        if (order.items.length === 0) {
            throw new BadRequestException('Cannot submit an empty order');
        }

        const updatedOrder = await this.prisma.order.update({
            where: { id },
            data: {
                status: OrderStatus.SUBMITTED,
                submittedAt: new Date(),
            },
            include: { items: true },
        });

        await this.auditService.log({
            userId,
            action: 'order.submit',
            entityType: 'order',
            entityId: id,
            metadata: { oldStatus: 'DRAFT', newStatus: 'SUBMITTED' },
        });

        return updatedOrder;
    }

    // ========== ADMIN OPERATIONS ==========

    async findAll(status?: OrderStatus) {
        const where: any = {};
        if (status) {
            where.status = status;
        }

        return this.prisma.order.findMany({
            where,
            include: {
                items: true,
                user: {
                    select: {
                        id: true,
                        email: true,
                        profile: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOneAdmin(id: string) {
        return this.findOne(id);
    }

    // ========== HELPERS ==========

    private async recalculateTotals(orderId: string) {
        const items = await this.prisma.orderItem.findMany({
            where: { orderId },
        });

        const subtotal = items.reduce(
            (sum, item) => sum.add(item.total),
            new Prisma.Decimal(0),
        );

        // For now, total = subtotal (no tax/discount in MVP)
        await this.prisma.order.update({
            where: { id: orderId },
            data: {
                subtotal,
                total: subtotal,
            },
        });
    }

    canTransition(from: OrderStatus, to: OrderStatus): boolean {
        return STATE_TRANSITIONS[from]?.includes(to) ?? false;
    }
}
