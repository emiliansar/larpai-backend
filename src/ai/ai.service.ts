
import { BadGatewayException, BadRequestException, Injectable, InternalServerErrorException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ChatDto, ServerDto, ServiceGetGenDto } from './dto/ai.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { QwenAdapter } from './adapters/qwen.adapter';
import { Message, ModelServer } from 'prisma/generated/client';
import { GigaChatAdapter } from './adapters/gigachat.adapter';

@Injectable()
export class AiService {
  constructor(
    private prisma: PrismaService,
    private qwenAdapter: QwenAdapter,
    private gigaChatAdapter: GigaChatAdapter
  ) {}

  // private readonly adapters: object = {
  //   "QwenAdapter": this.qwenAdapter
  // };

  InfoMsg(): string {
    return 'This action returns info message of AI';
  }

  async getGeneration(gen: ServiceGetGenDto): Promise<any> {
    // Проверка: userId должен быть передан
    if (!gen.user_id) {
      throw new BadRequestException('Не указан идентификатор пользователя');
    }

    // Проверка: пользователь должен существовать
    const user = await this.prisma.user.findUnique({
      where: { id: gen.user_id }
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    let chat: any;

    if (!gen.chat_id) {
      chat = await this.prisma.chat.create({
        data: {
          userId: gen.user_id,
          title: 'Новый чат',
        }
      });
    } else {
      chat = await this.prisma.chat.findUnique({
        where: {
          id: gen.chat_id,
          userId: gen.user_id
        }
      });
    }

    if (!chat || !chat.id) {
      throw new NotFoundException("Чата не существует или он вам не принадлежит");
    }

    await this.prisma.message.create({
      data: {
        chatId: chat.id,
        from: 'user',
        text: gen.text
      }
    });

    const model = await this.prisma.model.findUnique({
      where: {
        modelName: gen.model
      }
    });

    const servers = await this.prisma.modelServer.findMany({
      where: {
        modelId: model?.id,
        enabled: true
      }
    });

    const srv = await this.healthCheck(servers);

    let message: Message;


    switch(srv.adapterType) {
      case 'QwenAdapter':
        message =  await this.qwenAdapter.generate(
          gen,
          srv,
          chat
        );
        console.log('Adapter returned:', message);
        return message;
      case 'GigaChatAdapter':
        message =  await this.gigaChatAdapter.generate(
          gen,
          srv,
          chat
        );
        console.log('Adapter returned:', message);
        return message;
      default:
        throw new BadRequestException(`Адаптер ${srv.adapterType} не поддерживается`);
    }

    return message;
  }

  async getAllChats(userId: number): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    if (!user) throw new BadRequestException("Такого пользователя не существует");

    return await this.prisma.chat.findMany({
      where: {
        userId: user.id
      }
    });
  }

  async getAllMsgFromChat(userId: number, chat_id: number): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    if (!user) throw new BadRequestException("Такого пользователя не существует");

    const chat = await this.prisma.chat.findUnique({
      where: {
        id: chat_id
      }
    });

    if (!chat) throw new BadRequestException("Такого чата не существует");

    return await this.prisma.message.findMany({
      where: {
        chatId: chat.id
      }
    });
  }

  private async healthCheck(servers: ModelServer[]): Promise<ModelServer> {
    console.log(`Количество серверов: ${servers.length}`);

    for (const srv of servers) {
      if (!srv.healthEndpoint) {
        return srv;
      }

      try {
        const response = await fetch(
          `${srv.baseUrl}${srv.healthEndpoint}`
        );

        if (response.ok) {
          return srv;
        }
      } catch {
        // Этот сервер недоступен, проверяем следующий
      }
    }

    throw new ServiceUnavailableException('Ни один сервер для этой модели не доступен. Попробуйте другую');
  }
}
