
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ResponseUserDto, UpdateUserDto, UserDto } from './dto/user.dto';

@Injectable()
export class UserService {
    constructor(
        private readonly prisma: PrismaService
    ) {}

  InfoMsg(): string {
    return 'This action returns info message of user';
  }

  async getAll(): Promise<ResponseUserDto[]> {
    return await this.prisma.user.findMany({
      omit: {
        password: true
      }
    });
  }

  async getUser(userId: number): Promise<ResponseUserDto> {
    if (!userId) {
      throw new BadRequestException("Идентификатор пользователя неверный или не передан");
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      },
      omit: {
        password: true
      }
    });

    if (!user || !user.id) {
      throw new NotFoundException("Пользователь не найден");
    }

    return user;
  }

  async updateUser(
    userId: number,
    dto: UpdateUserDto
  ): Promise<ResponseUserDto> {
    if (!userId) {
      throw new BadRequestException("Идентификатор пользователя неверный или не передан");
    }

    if (!dto.name) {
      throw new BadRequestException("Новое имя пользователя переданно некорректно");
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    if (!user || !userId) {
      throw new BadRequestException("Нет пользователя с таким идентификатором");
    }

    const updUser = await this.prisma.user.update({
      where: {
        id: user.id
      },
      data: {
        name: dto.name
      },
      omit: {
        password: true
      }
    });

    return updUser;
  }

  async deleteUser(userId: number): Promise<null> {
    if (!userId) {
      throw new BadRequestException("Идентификатор пользователя не передан");
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    if (!user || !user.id) {
      throw new BadRequestException("Пользователя с таким идентификатором нет");
    }

    await this.prisma.user.delete({
      where: {
        id: user.id
      }
    });

    return null;
  }
}
