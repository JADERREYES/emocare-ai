import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class SubscriptionGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (user.role === 'admin') return true;

        const now = new Date();
        const trialEnd = new Date(user.trialEndDate);

        // Lógica de bloqueo
        if (user.subscriptionStatus === 'expired' || (user.subscriptionStatus === 'trial' && now > trialEnd)) {
            throw new ForbiddenException({
                code: 'PAYMENT_REQUIRED',
                message: 'Acceso restringido. Su periodo de prueba ha finalizado.',
                paymentRef: user.paymentReference // Le pasamos la PK al front para que sepa qué cobrar
            });
        }

        return true;
    }
}