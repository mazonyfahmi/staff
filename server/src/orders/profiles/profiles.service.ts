import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from '../dto';

@Injectable()
export class ProfilesService {
    constructor(private prisma: PrismaService) { }

    async findByUserId(userId: string) {
        // Get or create profile
        let profile = await this.prisma.userProfile.findUnique({
            where: { userId },
        });

        if (!profile) {
            profile = await this.prisma.userProfile.create({
                data: { userId },
            });
        }

        return profile;
    }

    async update(userId: string, dto: UpdateProfileDto) {
        // Ensure profile exists
        await this.findByUserId(userId);

        return this.prisma.userProfile.update({
            where: { userId },
            data: {
                ...dto,
                dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
                passportExpiry: dto.passportExpiry ? new Date(dto.passportExpiry) : undefined,
            },
        });
    }

    async findAll() {
        return this.prisma.userProfile.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        status: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}
