import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserStatus, UserRole, SubscriptionStatus } from '../users/schemas/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CreateAdminScript {
    constructor(
        @InjectModel('User') private userModel: Model<any>,
    ) { }

    async run() {
        const adminEmail = 'admin@emocare.ai';
        const existingAdmin = await this.userModel.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log('✅ Admin user already exists');
            return;
        }

        const hashedPassword = await bcrypt.hash('Admin123!', 10);

        const adminUser = new this.userModel({
            email: adminEmail,
            name: 'System Administrator',
            password: hashedPassword,
            status: UserStatus.ACTIVE,
            subscription: SubscriptionStatus.PREMIUM,
            role: UserRole.ADMIN,
            isAdmin: true,
            isActive: true,
        });

        await adminUser.save();
        console.log('✅ Admin user created successfully');
        console.log(`📧 Email: ${adminEmail}`);
        console.log('🔑 Password: Admin123!');
    }
}

// Script para ejecutar manualmente
async function createAdmin() {
    // Código para crear admin manualmente
    console.log('Run this script via NestJS CLI or import in a module');
}