import { IsBoolean, IsDate, IsNumber, IsOptional, IsString, MaxLength } from "class-validator";

export class ControllerGetGenDto {
    @IsString()
    model: string

    chat_id: number | null

    @IsString()
    @MaxLength(1000)
    text: string
}

export class ServiceGetGenDto {
    user_id: number

    @IsString()
    model: string

    chat_id: number | null

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    text: string
}

export class MessageDto {
    id: number
    chatId: number
    from: string
    text: string
    createdAt: Date
    updatedAt: Date
}

export class ChatDto {
    @IsNumber()
    id: number

    @IsNumber()
    userId: number
    
    @IsString()
    title: string
    
    @IsOptional()
    @IsDate()
    createdAt: Date
    
    @IsOptional()
    @IsDate()
    updateAt: Date
}

export class ServerDto {
    @IsNumber()
    id:             number

    @IsNumber()
    modelId:        number

    @IsString()
    baseUrl:        string

    @IsString()
    endpoint:       string

    @IsString()
    healthEndpoint: string

    @IsString()
    adapterType:    string

    @IsNumber()
    timer:          number

    @IsBoolean()
    enabled:        boolean

    @IsDate()
    createdAt:      Date

    @IsDate()
    updatedAt:      Date
}