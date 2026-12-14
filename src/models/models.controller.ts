import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ModelsService } from "./models.service";
import { AuthGuard } from "src/auth/guards/jwt.guard";
import { CreateModelDto } from "./dto/models.dto";
import { Model } from "prisma/generated/client";

@Controller('models')
export class ModelsController {
    constructor(
        private modelsService: ModelsService
    ) {}

    @Get('')
    async getModels(): Promise<any> {
        return this.modelsService.getModels();
    }
    
    @Get('m')
    async getModel(
        @Body() dto: { id: number }
    ): Promise<any> {
        return this.modelsService.getModel(dto.id);
    }

    @UseGuards(AuthGuard)
    @Post('create')
    async createModel(
        @Body() dto: CreateModelDto
    ): Promise<Model> {
        return await this.modelsService.createModel(dto);
    }
}