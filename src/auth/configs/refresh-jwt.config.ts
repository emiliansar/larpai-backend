import { registerAs } from "@nestjs/config";
import { JwtModuleOptions } from "@nestjs/jwt";
import { StringValue } from "ms";

export default registerAs(
    'refresh-jwt',
    () => ({
        secret: process.env.REFRESH_JWT_SECRET as string,
        signOptions: {
            expiresIn: process.env.REFRESH_JWT_EXPIRE_IN as StringValue
        },
    }),
);