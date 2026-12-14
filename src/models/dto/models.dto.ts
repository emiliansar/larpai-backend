import { IsBoolean, IsDate, IsEnum, IsNumber, IsOptional, IsString } from "class-validator"
import { ModelType } from "prisma/generated/enums"

export class CreateModelDto {
    @IsString()
    name:       string

    @IsString()
    model_name: string

    @IsOptional()
    @IsString()
    desc:       string

    @IsEnum(ModelType)
    type:       ModelType

    @IsBoolean()
    enabled:    boolean
}

export class ResponseModelDto {
    @IsNumber()
    id:         number
    
    @IsString()
    name:       string

    @IsString()
    model_name: string

    @IsOptional()
    @IsString()
    desc:       string

    @IsString()
    @IsEnum(ModelType)
    type:       ModelType

    @IsBoolean()
    enabled:    string

    @IsDate()
    createdAt:  Date

    @IsDate()
    updatedAt:  Date
}