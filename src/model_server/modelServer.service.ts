import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateModelServerDto } from "./dto/modelServer.dto";

@Injectable()
export class ModelServerService {
  constructor(
    private prisma: PrismaService
  ) {}

  async getModelServers() {
    return await this.prisma.modelServer.findMany();
  }

  async createModelServer(dto: CreateModelServerDto) {
    if (
           !dto.model_id
        || !dto.base_url
        || !dto.endpoint
        || !dto.adapter_type
    ) {
        throw new BadRequestException("Переданны неверные данные");
    }

    const model = await this.prisma.model.findUnique({
        where: {
            id: dto.model_id
        }
    });

    if (!model) {
        throw new NotFoundException("Модель с таким идентификатором не найдена");
    }

    return await this.prisma.modelServer.create({
        data: {
            modelId:        dto.model_id,
            baseUrl:        dto.base_url,
            endpoint:       dto.endpoint,
            healthEndpoint: dto.health_endpoint,
            adapterType:    dto.adapter_type,
            timer:          dto.timer,
            enabled:        dto.enabled
        }
    });
  }
}