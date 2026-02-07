import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsIn, IsNumber, IsOptional, MinLength } from 'class-validator';

export class CreateUserDto {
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

    @ApiProperty({ required: false, example: 100 })
    @IsOptional()
    @IsNumber()
    energy?: number = 100;

    @ApiProperty({ required: false, example: 50 })
    @IsOptional()
    @IsNumber()
    wellnessScore?: number = 50;

    @ApiProperty({ required: false, example: 'user' })
    @IsOptional()
    @IsIn(['user', 'admin', 'therapist'])
    role?: string = 'user';

    @ApiProperty({ required: false, example: 'free' })
    @IsOptional()
    @IsIn(['free', 'premium', 'trial'])
    subscription?: string = 'free';
}