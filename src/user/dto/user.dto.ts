import { IsDate, IsEmail, IsNumber, IsString, MaxLength } from "class-validator";

export class UserDto {
    @IsNumber()
    id: number

    @IsString()
    @MaxLength(100)
    name: string

    @IsEmail()
    @MaxLength(500)
    email: string

    @IsString()
    password: string

    @IsDate()
    createdAt: Date

    @IsDate()
    updatedAt: Date
}

export class ResponseUserDto {
    @IsNumber()
    id: number

    @IsString()
    name: string

    @IsEmail()
    email: string

    @IsDate()
    createdAt: Date

    @IsDate()
    updatedAt: Date
}

export class UpdateUserDto {
    @IsString()
    @MaxLength(100)
    name: string
}