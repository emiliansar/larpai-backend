import { Module } from "@nestjs/common";
import { AuthModule } from "src/auth/auth.module";
import { PrismaModule } from "src/prisma/prisma.module";
import { ModelServerController } from "./modelServer.controller";
import { ModelServerService } from "./modelServer.service";

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [ModelServerController],
  providers: [ModelServerService],
})
export class ModelServerModule {}