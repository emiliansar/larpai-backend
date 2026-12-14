import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from "class-validator";
import { AdapterType } from "prisma/generated/enums";

export class CreateModelServerDto {
    @IsNumber()
    model_id: number

    @IsString()
    base_url: string

    @IsString()
    endpoint: string

    @IsString()
    health_endpoint: string

    @IsEnum(AdapterType)
    adapter_type: AdapterType

    @IsOptional()
    @IsNumber()
    timer: number

    @IsOptional()
    @IsBoolean()
    enabled: boolean
}