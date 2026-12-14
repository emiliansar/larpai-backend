
import { Body, Controller, DefaultValuePipe, Get, ParseIntPipe, Post, Query, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/jwt.guard';
import { MessageService } from './message.service';
import { CtrGetMessagesDto } from './dto/message.dto';

@Controller('message')
export class MessageController {
    constructor(
        private readonly messageService: MessageService
    ) {}

    @Get('info')
    InfoMsg(): string {
        return this.messageService.InfoMsg();
    }

    @UseGuards(AuthGuard)
    @Get('')
    async getMessages(
        @Request() req,
        @Query('chatId', ParseIntPipe) chatId: number,
        @Query('skip', new DefaultValuePipe(0), ParseIntPipe) skip: number,
        @Query('take', new DefaultValuePipe(10), ParseIntPipe) take: number,
    ): Promise<any> {
        return await this.messageService.getMessages({
            userId: req.user.sub,
            chatId,
            skip,
            take
        });
    }

    // @UseGuards(AuthGuard)
    // @Get('all')
    // async getAllMessages(
    //     @Request() req,
    //     @Query('chatId', ParseIntPipe) chatId: number
    // ): Promise<any> {
    //     return await this.messageService.getMessages({
    //         userId: req.user.sub,
    //         chatId
    //     });
    // }
}
