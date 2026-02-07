import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { UserStatus } from '../../users/schemas/user.schema';

@Injectable()
export class ReadOnlyGuard implements CanActivate {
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

        // Si el usuario tiene suscripción expirada, solo puede leer
        if (user.subscription === 'expired' || user.status === UserStatus.SUSPENDED) {
            // Permitir solo métodos GET (lectura)
            if (request.method !== 'GET') {
                throw new ForbiddenException('Solo lectura permitida para usuarios con suscripción expirada');
            }
        }

        return true;
    }
}