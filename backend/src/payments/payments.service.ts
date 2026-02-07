import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { UserStatus, SubscriptionStatus } from '../users/schemas/user.schema';

@Injectable()
export class PaymentsService {
    constructor(private readonly usersService: UsersService) { }

    async handlePaymentSuccess(userId: string) {
        // Usar updateSubscription de UsersService
        const userModel = (this.usersService as any).userModel;
        if (userModel) {
            await userModel.findByIdAndUpdate(userId, {
                status: UserStatus.ACTIVE,
                subscription: SubscriptionStatus.PREMIUM,
                lastPaymentDate: new Date()
            });
        }
        return { message: 'Subscripción activada' };
    }

    async handleTrialExpired(userId: string) {
        const userModel = (this.usersService as any).userModel;
        if (userModel) {
            await userModel.findByIdAndUpdate(userId, {
                subscription: SubscriptionStatus.EXPIRED
            });
        }
    }
}