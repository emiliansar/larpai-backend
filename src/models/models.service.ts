import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateModelDto } from "./dto/models.dto";
import { Model } from "prisma/generated/client";

@Injectable()
export class ModelsService {
    constructor(
        private prisma: PrismaService
    ) {}

    async getModels() {
        return await this.prisma.model.findMany();
    }

    async getModel(id: number) {
        if (!id) {
            throw new BadRequestException("Непередан идентификатор модели");
        }

        return await this.prisma.model.findUnique({
            where: {
                id: id
            }
        });
    }

    async createModel(dto: CreateModelDto): Promise<Model> {
        if (!dto.name || !dto.model_name || !dto.type) {
            throw new BadRequestException("Вы не передали name или modelName или тип для модели");
        }

        const neural_network = await this.prisma.model.findUnique({
            where: {
                modelName: dto.model_name
            }
        });

        if (neural_network) {
            throw new BadRequestException("модель с таким modelName уже существует");
        }

        return await this.prisma.model.create({
            data: {
                name: dto.name,
                modelName: dto.model_name,
                description: dto.desc ?? null,
                type: dto.type,
                enabled: dto.enabled
            }
        });
    }
}