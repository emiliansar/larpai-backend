import { Module } from '@nestjs/common';
import { AiModule } from './ai/ai.module';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ModelsModule } from './models/models.module';
import { ModelServerModule } from './model_server/modelServer.module';
import { ChatModule } from './chat/chat.module';
import { MessageModule } from './message/message.module';
import { ImagesModule } from './images/images.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    AuthModule,
    AiModule,
    UserModule,
    ModelsModule,
    PrismaModule,
    ModelServerModule,
    ChatModule,
    MessageModule,
    ImagesModule
],
})
export class AppModule {}
