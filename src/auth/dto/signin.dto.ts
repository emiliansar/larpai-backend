import { IsEmail, IsString, MaxLength } from "class-validator";

export class SignInDto {
    @IsEmail()
    @MaxLength(500)
    email: string

    @IsString()
    password: string
}