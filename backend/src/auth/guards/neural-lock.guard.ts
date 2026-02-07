import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class NeuralLockGuard implements CanActivate {
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const user = request.user; // Obtenido del JWT anterior

        if (user.isNeuralLocked) {
            throw new ForbiddenException('ERROR_NEURAL_DISCONNECT: Tu acceso ha sido revocado por protocolos de seguridad.');
        }
        return true;
    }
}