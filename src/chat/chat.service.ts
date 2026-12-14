import { BadRequestException, Get, Injectable, Request, UseGuards } from "@nestjs/common";
import { Chat } from "prisma/generated/client";
import { AuthGuard } from "src/auth/guards/jwt.guard";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class ChatService {
    constructor(
        private prisma: PrismaService
    ) {}

    async getChats(userId: number): Promise<Chat[]> {
        if (!userId) {
            throw new BadRequestException("Идентификатор пользователя не передан");
        }

        const user = await this.prisma.user.findUnique({
            where: {
                id: userId
            }
        });

        if (!user || !user.id) {
            throw new BadRequestException("Пользователь с таким идентификатором не найден");
        }

        const chats = await this.prisma.chat.findMany({
            where: {
                userId: user.id
            }
        });

        console.log("chats:");
        console.log(chats);

        return chats;
    }
}