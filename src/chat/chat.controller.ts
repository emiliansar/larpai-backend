import { Controller, Get, Request, UseGuards } from "@nestjs/common";
import { ChatService } from "./chat.service";
import { AuthGuard } from "src/auth/guards/jwt.guard";

@Controller("chat")
export class ChatController {
    constructor(
        private chatService: ChatService
    ) {}

    @UseGuards(AuthGuard)
    @Get('all')
    async getChats(
        @Request() req
    ) {
        return await this.chatService.getChats(req.user.sub);
    }
}