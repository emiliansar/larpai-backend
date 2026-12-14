import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserDto } from './dto/user.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { SignInDto } from './dto/signin.dto';
import { JwtService } from '@nestjs/jwt';
import refreshJwtConfig from './configs/refresh-jwt.config';
import { ConfigType } from '@nestjs/config';
import { AuthJwtPayload } from './types/auth-jwtPayloads';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        @Inject(refreshJwtConfig.KEY) private refreshTokenConfig: ConfigType<typeof refreshJwtConfig>
    ) {}

    async register(dto: RegisterDto) {
        if (!dto.email || !dto.password) throw new UnauthorizedException("Отсутствует имя или пароль");

        const IsEmail = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            }
        });
        if (IsEmail) throw new UnauthorizedException("Пользователь с такой эл. почтой уже есть");
        
        let name = ''
        let address = '';

        if (dto.name) {
            name = dto.name
        } else if (!dto.name) {
            [name, address] = dto.email.split('@');
        }

        const salt = await bcrypt.genSalt();
        const hash = await bcrypt.hash(dto.password, salt);

        const user =  await this.prisma.user.create({
            data: {
                ...dto,
                name: name,
                password: hash
            }
        });

        const { email, ...coreData } = user;

        return await this.signIn({ email, password: dto.password });
    }

    async signIn(dto: SignInDto): Promise<{
        id: number,
        name: string,
        email: string,
        createdAt: Date,
        updatedAt: Date,
        access_token: string,
        refresh_token: string,
        access_expired_at: number,
        refresh_expired_at: number,
    }> {
        console.log("signIn started")
        if (!dto.email || !dto.password) throw new UnauthorizedException("Отсутствует почта или пароль");

        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            }
        });
        if (!user) throw new UnauthorizedException("Пользователя с такой эл. почтой не существует");

        const isMatch = await bcrypt.compare(dto.password, user.password);
        if (!isMatch) throw new UnauthorizedException("Пароль не верный");

        const payload = { sub: user.id, email: user.email };
        const access_token = await this.jwtService.signAsync(payload);
        const refresh_token = await this.jwtService.signAsync(payload, {
            secret: this.refreshTokenConfig.secret,
            expiresIn: this.refreshTokenConfig.signOptions?.expiresIn,
        });

        const accessPayload = this.jwtService.decode(access_token) as { exp: number };
        const refreshPayload = this.jwtService.decode(refresh_token) as { exp: number };

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            access_token,
            refresh_token,
            access_expired_at: accessPayload.exp * 1000,
            refresh_expired_at: refreshPayload.exp * 1000,
        }
    }

    async refreshToken(userId: number) {
        const payload: AuthJwtPayload = { sub: userId };

        const access_token = await this.jwtService.sign(payload);
        const refresh_token = await this.jwtService.sign(payload, {
            secret: this.refreshTokenConfig.secret,
            expiresIn: this.refreshTokenConfig.signOptions?.expiresIn,
        });

        const accessPayload = this.jwtService.decode(access_token) as { exp: number };
        const refreshPayload = this.jwtService.decode(refresh_token) as { exp: number };

        return {
            id: userId,
            access_token,
            refresh_token,
            access_expired_at: accessPayload.exp * 1000,
            refresh_expired_at: refreshPayload.exp * 1000,
        }
    }
}
