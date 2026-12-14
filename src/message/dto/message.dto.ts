import { IsNumber } from "class-validator"

export class CtrGetMessagesDto {
    @IsNumber()
    chatId: number
    
    @IsNumber()
    skip: number
    
    @IsNumber()
    take: number
}

export class SrvGetMessagesDto {
    @IsNumber()
    userId: number
    
    @IsNumber()
    chatId: number
    
    @IsNumber()
    skip: number
    
    @IsNumber()
    take: number
}