import { BadGatewayException, Injectable, InternalServerErrorException, ServiceUnavailableException } from '@nestjs/common';
import { ServiceGetGenDto } from '../dto/ai.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Message, ModelServer } from 'prisma/generated/client';

@Injectable()
export class QwenAdapter {
    constructor(
        private prisma: PrismaService
    ) {}

    async generate(
        prompt: ServiceGetGenDto,
        server: ModelServer,
        chat: any
    ): Promise<Message> {
        const messages = await this.prisma.message.findMany({
            where: {
                chatId: chat.id
            },
            orderBy: {
                createdAt: 'desc'
            },
            take: 10
        });

        messages.reverse();

        const context = messages.map(msg => ({
            role: msg.from,
            content: msg.text
        }));

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), server.timer ?? 600000);

        try {
            const response = await fetch(
                `${server.baseUrl}${server.endpoint}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        model: prompt.model,
                        messages: [
                            ...context,
                            {
                                role: 'user',
                                content: prompt.text,
                            },
                        ],
                        stream: false,
                    }),
                    signal: controller.signal,
                },
            );

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new ServiceUnavailableException(`AI сервер вернул статус ${response.status}`);
            }

            const data = await response.json();

            if (!data.choices[0].message.content) {
                throw new ServiceUnavailableException("Ответа нет");
            }

            const message = await this.prisma.message.create({
                data: {
                    chatId: chat.id,
                    from: 'assistant',
                    text: data.choices[0].message.content
                }
            });

            return message;
        } catch (error: any) {
            clearTimeout(timeoutId);

            const isTimeout =
                error.name === 'TimeoutError' ||
                error.name === 'AbortError' ||
                error.cause?.code === 'UND_ERR_HEADERS_TIMEOUT';

            if (isTimeout) {
                throw new BadGatewayException('Модель генерирует ответ слишком долго. Попробуйте сократить запрос.');
            }

            if (error.cause?.code === 'ECONNREFUSED') {
                throw new ServiceUnavailableException('AI-сервер сейчас недоступен.');
            }

            throw new InternalServerErrorException(`Ошибка при генерации: ${error.message}`);
        }
    }
}