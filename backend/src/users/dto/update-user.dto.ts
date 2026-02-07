import { IsEmail, IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';

export class UpdateUserDto {
    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    role?: string;

    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsString()
    subscription?: string;

    @IsOptional()
    @IsString()
    gender?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    wellnessScore?: number;

    @IsOptional()
    @IsNumber()
    interactionCount?: number;

    @IsOptional()
    isAdmin?: boolean;

    @IsOptional()
    isActive?: boolean;
}