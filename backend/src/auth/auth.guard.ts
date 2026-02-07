import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();

        // Para desarrollo: simular usuario autenticado
        // En producción, implementar verificación JWT
        request.user = {
            sub: 'dev-user-id',
            _id: 'dev-user-id',
            email: 'user@example.com',
            role: 'user',
            name: 'Usuario Desarrollo'
        };

        return true;
    }
}