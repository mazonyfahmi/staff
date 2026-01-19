
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('Checking for admin account...');

    const admin = await prisma.user.findFirst({
        where: {
            isAdmin: true,
        },
    });

    if (admin) {
        console.log('✅ Admin account already exists:');
        console.log(`   Email: ${admin.email}`);
        console.log(`   ID: ${admin.id}`);
    } else {
        console.log('⚠️ No admin account found. Creating default admin...');

        const email = process.env.ADMIN_EMAIL || 'admin@admin.com';
        const password = process.env.ADMIN_PASSWORD;
        if (!password) {
            console.error('❌ ADMIN_PASSWORD environment variable is not set.');
            process.exit(1);
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const newAdmin = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                isAdmin: true,
                status: 'active', // Using string literal as import might be tricky without compilation
            },
        });

        console.log('✅ Default admin account created successfully:');
        console.log(`   Email: ${email}`);
        console.log(`   Password: ${password}`);
        console.log(`   ID: ${newAdmin.id}`);
        console.log('   PLEASE CHANGE THIS PASSWORD IMMEDIATELY AFTER LOGIN!');
    }
}

main()
    .catch((e) => {
        console.error('❌ Error checking/creating admin:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
