import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Verificamos si existe usuario y si es admin
        if (!user || user.role !== 'admin') {
            throw new ForbiddenException('Acceso restringido: Se requieren permisos de Administrador.');
        }
        return true;
    }
}