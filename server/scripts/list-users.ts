import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listUsers() {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                isAdmin: true,
                status: true,
                createdAt: true,
                profile: {
                    select: {
                        fullName: true,
                        fullNameAr: true,
                        phone: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        console.log('\n📋 Users in Database:\n');
        console.log('Total Users:', users.length);
        console.log('─'.repeat(80));

        users.forEach((user, index) => {
            const displayName = user.profile?.fullName || user.profile?.fullNameAr || 'No Name';
            console.log(`\n${index + 1}. ${displayName}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Role: ${user.isAdmin ? 'Admin' : 'User'}`);
            console.log(`   Status: ${user.status}`);
            if (user.profile?.phone) {
                console.log(`   Phone: ${user.profile.phone}`);
            }
            console.log(`   Created: ${user.createdAt.toLocaleString('ar-EG')}`);
            console.log(`   ID: ${user.id}`);
        });

        console.log('\n' + '─'.repeat(80));
        console.log('\n✅ Done!\n');
    } catch (error) {
        console.error('❌ Error fetching users:', error);
    } finally {
        await prisma.$disconnect();
    }
}

listUsers();
