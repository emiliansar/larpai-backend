import { BadGatewayException, BadRequestException, Injectable, InternalServerErrorException, ServiceUnavailableException } from "@nestjs/common";
import { Message, ModelServer } from "prisma/generated/client";
import { PrismaService } from "src/prisma/prisma.service";
import { ServiceGetGenDto } from "../dto/ai.dto";
import { join } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

@Injectable()
export class ZTurboAdapter {
    constructor(
        private prisma: PrismaService
    ) {}

    async generate(
        prompt: ServiceGetGenDto,
        server: ModelServer,
        chat: any
    ): Promise<Message> {
        const API_KEY = process.env.API_KEY_ZTURBO ?? null;

        if (!API_KEY) {
            throw new InternalServerErrorException(`API ключ для ${prompt.model} не найден`);
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), server.timer ?? 600000);

        try {
            const response = await fetch(
                `${server.baseUrl}${server.endpoint}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        "X-API-Key": API_KEY
                    },
                    body: JSON.stringify({
                        prompt: prompt.text,
                        width: 1024,
                        height: 1024,
                        wait: true
                    }),
                    signal: controller.signal,
                },
            );

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new ServiceUnavailableException(`AI сервер вернул статус ${response.status}`);
            }

            const data = await response.json();

            if (!data.image_url) {
                throw new ServiceUnavailableException("Ответа нет");
            }

            const imagePath = await this.saveImageToServer(
                data.id,
                data.image_url
            );

            const message = await this.prisma.message.create({
                data: {
                    chatId: chat.id,
                    from: 'assistant',
                    text: "Изображение сгенерировано",
                    type: 'IMAGE',

                    images: {
                        create: {
                            fileName: `${data.id}.png`
                        }
                    }
                },

                include: {
                    images: true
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

    async saveImageToServer(name: string, url: string): Promise<string> {
        const response = await fetch(
            url,
            {
                method: "GET",
                headers: {
                    'Content-Type': 'image/png'
                }
            }
        );

        if (!response.ok) {
            throw new BadRequestException(`Ошибка скачивания: ${response.status}`);
        }

        const buffer = Buffer.from(await response.arrayBuffer());

        const uploadDir = join(process.cwd(), 'uploads');
        await mkdir(uploadDir, { recursive: true });

        const filePath = join(uploadDir, `${name}.png`);
        await writeFile(filePath, buffer);

        return filePath;
    }
}