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

    @IsDate()
    createdAt: Date

    @IsDate()
    updatedAt: Date
}