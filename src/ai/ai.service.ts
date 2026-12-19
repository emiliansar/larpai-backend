
import { BadGatewayException, BadRequestException, Injectable, InternalServerErrorException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ChatDto, ServerDto, ServiceGetGenDto } from './dto/ai.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { QwenAdapter } from './adapters/qwen.adapter';
import { Message, ModelServer } from 'prisma/generated/client';
import { GigaChatAdapter } from './adapters/gigachat.adapter';
import { ZTurboAdapter } from './adapters/zturbo.adapter';

@Injectable()
export class AiService {
  constructor(
    private prisma: PrismaService,
    private qwenAdapter: QwenAdapter,
    private gigaChatAdapter: GigaChatAdapter,
    private zTurboAdapter: ZTurboAdapter
  ) {}

  InfoMsg(): string {
    return 'This action returns info message of AI';
  }

  async getGeneration(gen: ServiceGetGenDto): Promise<any> {
    // Проверка: userId должен быть передан
    if (!gen.user_id) {
      console.log('Идентификатор пользователя не передан');
      throw new BadRequestException('Не указан идентификатор пользователя');
    }

    // Проверка: пользователь должен существовать
    const user = await this.prisma.user.findUnique({
      where: { id: gen.user_id }
    });

    if (!user) {
      console.log("Такого пользователя не существует");
      throw new NotFoundException('Пользователь не найден');
    }

    console.log("Пользователь найден");

    let chat: any;

    if (!gen.chat_id) {
      chat = await this.prisma.chat.create({
        data: {
          userId: gen.user_id,
          title: 'Новый чат',
        }
      });
      console.log("Создан новый чат");
    } else {
      chat = await this.prisma.chat.findUnique({
        where: {
          id: gen.chat_id,
          userId: gen.user_id
        }
      });
      console.log("Поиск чата");
    }

    if (!chat || !chat.id) {
      console.log("Не нашёл чат ил его нет");
      throw new NotFoundException("Чата не существует или он вам не принадлежит");
    }

    console.log("Нашёл чат");

    await this.prisma.message.create({
      data: {
        chatId: chat.id,
        from: 'user',
        text: gen.text
      }
    });

    console.log("Создал сообщение пользователя")

    const model = await this.prisma.model.findUnique({
      where: {
        modelName: gen.model
      }
    });

    console.log("Нашёл модель ИИ");

    const servers = await this.prisma.modelServer.findMany({
      where: {
        modelId: model?.id,
        enabled: true
      }
    });

    console.log("Взял список серверов");

    const srv = await this.healthCheck(servers);

    console.log(`Нашёл подходящий сервер: ${srv.baseUrl}`);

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
      case 'ZTurboAdapter':
        message = await this.zTurboAdapter.generate(
          gen,
          srv,
          chat
        );
        console.log('Adapter returned:', message);
        return message;
      default:
        console.log("Такого адаптера нет: " + srv.adapterType);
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
        console.log(`Нашёл облачный сервер: ${srv.baseUrl}`);
        return srv;
      }

      try {
        console.log(`Пробую сделать запрос... ${srv.baseUrl}`);
        const response = await fetch(
            `${srv.baseUrl}${srv.healthEndpoint}`,
            {
                signal: AbortSignal.timeout(5000)
            }
        );

        if (response.ok) {
          console.log(`Сервер ответил Response OK: ${srv.healthEndpoint}`);
          return srv;
        }

        console.log(`Сервер не ответил: ${srv.baseUrl}`);
      } catch (error: any) {
        console.error('Ошибка проверки сервера:', {
          url: `${srv.baseUrl}${srv.healthEndpoint}`,
          message: error.message,
          cause: error.cause?.message,
          code: error.cause?.code,
        });
      }
    }

    console.log("Ни один сервер для этой модели не доступен");
    throw new ServiceUnavailableException('Ни один сервер для этой модели не доступен. Попробуйте другую');
  }
}
