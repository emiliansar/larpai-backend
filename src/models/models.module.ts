import { Module } from "@nestjs/common";
import { PrismaModule } from "src/prisma/prisma.module";
import { ModelsController } from "./models.controller";
import { ModelsService } from "./models.service";
import { AuthModule } from "src/auth/auth.module";

@Module({
    imports: [PrismaModule, AuthModule],
    controllers: [ModelsController],
    providers: [ModelsService]
})
export class ModelsModule {}