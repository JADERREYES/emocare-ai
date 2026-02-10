// Si usas decorators, asegúrate de tener experimentalDecorators: true en tsconfig.json
export class CreateUserDto {
    email!: string;      // El signo ! indica a TS que será inicializado
    password!: string;
    name?: string;
}

export class User {
    id!: string;
    email!: string;
    password?: string;
    emailVerified: boolean = false; // Inicializador por defecto
    phoneVerified: boolean = false;
    role: 'admin' | 'user' | 'therapist' = 'user';
}