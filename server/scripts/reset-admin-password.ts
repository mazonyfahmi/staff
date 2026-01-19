import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function resetAdminPassword() {
    try {
        // Get password from CLI argument
        const newPassword = process.argv[2];

        if (!newPassword) {
            console.error('❌ Error: Password is required!');
            console.log('\nUsage: ts-node scripts/reset-admin-password.ts [PASSWORD]');
            console.log('Example: ts-node scripts/reset-admin-password.ts "MyNewPassword@123"\n');
            process.exit(1);
        }

        // Validate password strength
        if (newPassword.length < 8) {
            console.error('❌ Error: Password must be at least 8 characters long');
            process.exit(1);
        }

        console.log('\n🔐 Resetting Admin Password...\n');

        // Hash the new password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        // Find admin user
        const admin = await prisma.user.findFirst({
            where: {
                email: 'admin@admin.com',
            },
        });

        if (!admin) {
            console.log('❌ Admin user not found!');
            return;
        }

        // Update password
        await prisma.user.update({
            where: {
                id: admin.id,
            },
            data: {
                password: hashedPassword,
            },
        });

        console.log('✅ Password successfully reset!');
        console.log('─'.repeat(60));
        console.log(`📧 Email: admin@admin.com`);
        console.log(`🔑 Password: ${newPassword}`);
        console.log('─'.repeat(60));
        console.log('\n⚠️  Please save this password in a secure location!\n');

    } catch (error) {
        console.error('❌ Error resetting password:', error);
    } finally {
        await prisma.$disconnect();
    }
}

resetAdminPassword();
