import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { UserStatus, SubscriptionStatus } from '../../users/schemas/user.schema';

@Injectable()
export class PremiumGuard implements CanActivate {
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            throw new ForbiddenException('Usuario no autenticado');
        }

        if (user.status === UserStatus.BANNED) {
            throw new ForbiddenException('Usuario baneado');
        }

        // Verificar si el usuario tiene suscripción premium o es admin
        const hasPremiumAccess =
            user.subscription === SubscriptionStatus.PREMIUM ||
            user.role === 'admin' ||
            user.isAdmin === true;

        if (!hasPremiumAccess) {
            throw new ForbiddenException('Se requiere suscripción premium para acceder a este recurso');
        }

        return true;
    }
}