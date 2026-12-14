
import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { ControllerGetGenDto } from './dto/ai.dto';
import { AuthGuard } from 'src/auth/guards/jwt.guard';
import { Message } from 'prisma/generated/client';

@Controller('ai')
export class AiController {
    constructor(
        private readonly aiService: AiService
    ) {}

    @Get('info')
    InfoMsg(): string {
        return this.aiService.InfoMsg();
    }

    @UseGuards(AuthGuard)
    @Post('gen')
    async getGeneration(
        @Request() req,
        @Body() gen: ControllerGetGenDto
    ): Promise<Message> {
        return await this.aiService.getGeneration({
            user_id: req.user.sub,
            ...gen
        });
    }

    @UseGuards(AuthGuard)
    @Get('all-chats')
    async getAllChats(@Request() req) {
        return await this.aiService.getAllChats(req.user.sub);
    }

    @UseGuards(AuthGuard)
    @Get('all-chat-msg')
    async getAllMsgFromChat(@Request() req, @Body() data: { chat_id: number }) {
        return this.aiService.getAllMsgFromChat(req.user.sub, data.chat_id);
    }
}
