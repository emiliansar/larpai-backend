
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Post, Request, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { ResponseUserDto, UpdateUserDto, UserDto } from './dto/user.dto';
import { AuthGuard } from 'src/auth/guards/jwt.guard';

@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService
    ) {}

    @Get('info')
    InfoMsg(): string {
        return this.userService.InfoMsg();
    }

    @Get('all')
    async getAllUsers(): Promise<ResponseUserDto[]> {
        return await this.userService.getAll();
    }

    @UseGuards(AuthGuard)
    @Get('')
    async getUser(@Request() req) {
        return await this.userService.getUser(req.user.sub);
    }

    @UseGuards(AuthGuard)
    @Post('update')
    async updateUser(@Request() req, @Body() dto: UpdateUserDto) {
        return await this.userService.updateUser(req.user.sub, dto)
    }

    @UseGuards(AuthGuard)
    @Delete('delete')
    @HttpCode(HttpStatus.NO_CONTENT)
    async deleteUser(@Request() req) {
        const delUser = await this.userService.deleteUser(req.user.sub);
        return delUser;
    }
}
