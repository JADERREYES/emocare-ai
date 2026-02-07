import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsIn, MinLength } from 'class-validator';

export class RegisterDto {
    @ApiProperty({ example: 'usuario@emocare.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'Juan Pérez' })
    @IsString()
    @MinLength(2)
    name: string;

    @ApiProperty({ example: 'password123' })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({
        example: 'male',
        enum: ['male', 'female', 'other']
    })
    @IsIn(['male', 'female', 'other'])
    gender: string;
}