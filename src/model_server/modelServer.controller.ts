import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ModelServerService } from "./modelServer.service";
import { CreateModelServerDto } from "./dto/modelServer.dto";
import { AuthGuard } from "src/auth/guards/jwt.guard";

@Controller('model-server')
export class ModelServerController {
    constructor(
        private readonly modelServerService: ModelServerService
    ) {}

    @Get('')
    async getModelServer() {
        return await this.modelServerService.getModelServers();
    }

    @UseGuards(AuthGuard)
    @Post('create')
    async createModelServer(
        @Body() dto: CreateModelServerDto
    ) {
        return await this.modelServerService.createModelServer(dto);
    }
}