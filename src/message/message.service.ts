
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Message } from 'prisma/generated/browser';
import { PrismaService } from 'src/prisma/prisma.service';
import { SrvGetMessagesDto } from './dto/message.dto';

@Injectable()
export class MessageService {
  constructor(
    private prisma: PrismaService
  ) {}

  InfoMsg(): string {
    return 'This action returns info message of AI';
  }

  async getMessages(dto: SrvGetMessagesDto): Promise<Message[]> {
    if (!dto.chatId) {
        throw new BadRequestException("Идентификатор чата не передан");
    }

    const chat = await this.prisma.chat.findUnique({
        where: {
            id: dto.chatId,
            userId: dto.userId
        }
    });

    if (!chat) {
        throw new BadRequestException("Передан неверный идентификатор чата");
    }

    const messages = await this.prisma.message.findMany({
        where: {
            chatId: chat.id
        },
        include: {
            images: true
        },
        orderBy: {
            createdAt: 'desc'
        },
        skip: dto.skip,
        take: dto.take
    });

    return messages;
  }

//   async getMessages(dto: SrvGetMessagesDto): Promise<Message[]> {
//     if (!dto.chatId) {
//         throw new BadRequestException("Идентификатор чата не передан");
//     }

//     const chat = await this.prisma.chat.findUnique({
//         where: {
//             id: dto.chatId,
//             userId: dto.userId
//         }
//     });

//     if (!chat) {
//         throw new BadRequestException("Передан неверный идентификатор чата");
//     }

//     const messages = await this.prisma.message.findMany({
//         where: {
//             chatId: chat.id
//         },
//         orderBy: {
//             createdAt: 'desc'
//         },
//         skip: dto.skip,
//         take: dto.take
//     });

//     return messages;
//   }
}
