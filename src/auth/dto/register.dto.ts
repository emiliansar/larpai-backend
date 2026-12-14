import { IsEmail, IsNumber, IsOptional, IsString, MaxLength } from "class-validator";

export class RegisterDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    name: string

    @IsEmail()
    @MaxLength(500)
    email: string

    @IsString()
    password: string
}