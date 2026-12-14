import { BadGatewayException, BadRequestException, Injectable, InternalServerErrorException, ServiceUnavailableException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { ServiceGetGenDto } from "../dto/ai.dto";
import { Message, ModelServer } from "prisma/generated/client";
import { randomUUID } from 'crypto';

@Injectable()
export class GigaChatAdapter {
    private access_token: string | null = null;
    private expires_at = 0;

    private refreshPromise: Promise<string> | null = null;

    constructor(
        private prisma: PrismaService
    ) {}

    async generate(
        prompt: ServiceGetGenDto,
        server: ModelServer,
        chat: any
    ): Promise<Message> {
        const token = await this.getAccessToken();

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
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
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
                const text = await response.text();
                console.error('GigaChat error:', response.status, text);
                throw new ServiceUnavailableException(`GigaChat вернул ${response.status}: ${text}`);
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

            console.error('CAUSE:', error.cause);
            throw new InternalServerErrorException(`Ошибка при генерацииx2: ${error.message}`);
        }
    }

    async getAccessToken(): Promise<string> {
        if(this.access_token
            && Date.now() < this.expires_at - 60_000
        ) {
            return this.access_token;
        }

        if (!this.refreshPromise) {
            this.refreshPromise = this.refreshAccessToken().finally(() => {
                this.refreshPromise = null;
            });
        }

        return this.refreshPromise;
    }

    private async refreshAccessToken(): Promise<string> {
        let response: Response;

        try {
            response = await fetch(
                `https://ngw.devices.sberbank.ru:9443/api/v2/oauth`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'Accept': 'application/json',
                        'RqUID': randomUUID(),
                        'Authorization': `Basic ${process.env.GIGA_API_KEY}`
                    },
                    body: new URLSearchParams({
                        scope: process.env.GIGA_SCOPE ?? 'GIGACHAT_API_PERS',
                    }).toString()
                }
            );
        } catch (error: any) {
            console.error('CAUSE:', error.cause);
            throw new BadRequestException(`Ошибка сервера авторизации api.giga.chat: ${error.message}`);
        }

        if (!response.ok) {
            const text = await response.text();
            throw new BadRequestException(`GigaChat oauth вернул ${response.status}: ${text}`);
        }

        const data = (await response.json()) as {
            access_token: string;
            expires_at: number;
        };

        this.access_token = data.access_token;
        this.expires_at = data.expires_at;

        return this.access_token;
    }
}