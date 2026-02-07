import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Verificamos si el usuario existe y si tiene el flag isAdmin
    if (!user || !user.isAdmin) {
      throw new UnauthorizedException('Acceso restringido a administradores');
    }

    return true;
  }
}