import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';

@Injectable()
export class AdminService {
  constructor(private readonly usersService: UsersService) { }

  async getStats() {
    // Usar el método countDocuments si existe
    const userModel = (this.usersService as any).userModel;
    const totalUsers = userModel ? await userModel.countDocuments() : 0;

    return {
      totalUsers,
      activeUsers: 0,
      revenue: 4200,
      safetyLevel: 'MAX',
      activeSessions: 0,
      criticalAlerts: 0,
    };
  }

  async getAllUsers() {
    const userModel = (this.usersService as any).userModel;
    return userModel ? userModel.find().exec() : [];
  }

  // ✅ AGREGAR ESTOS MÉTODOS FALTANTES:
  async sendNudge(userId: string, message: string) {
    console.log(`[ADMIN] Sending nudge to user ${userId}: ${message}`);

    // Aquí iría la lógica para enviar notificación push/email
    return {
      success: true,
      userId,
      message,
      timestamp: new Date(),
      type: 'NEURAL_NUDGE'
    };
  }

  async toggleGhostMode(userId: string, active: boolean) {
    console.log(`[ADMIN] Ghost mode for user ${userId}: ${active ? 'ENABLED' : 'DISABLED'}`);

    // Aquí iría la lógica para modo fantasma (intervención invisible)
    return {
      success: true,
      userId,
      ghostMode: active,
      timestamp: new Date(),
      message: active ? 'Ghost mode activated' : 'Ghost mode deactivated'
    };
  }
}