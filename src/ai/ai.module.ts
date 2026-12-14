
import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AuthModule } from 'src/auth/auth.module';
import { PrismaModule } from 'src/prisma/prisma.module';
import { QwenAdapter } from './adapters/qwen.adapter';
import { ZTurboAdapter } from './adapters/zturbo.adapter';
import { GigaChatAdapter } from './adapters/gigachat.adapter';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [AiController],
  providers: [
    AiService,
    QwenAdapter,
    ZTurboAdapter,
    GigaChatAdapter
  ],
})
export class AiModule {}
