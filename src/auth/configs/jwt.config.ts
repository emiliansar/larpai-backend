import { registerAs } from "@nestjs/config";
import { JwtModuleOptions } from "@nestjs/jwt";
import { StringValue } from "ms";

export default registerAs(
    'jwt',
    () => ({
        secret: process.env.JWT_SECRET as string,
        signOptions: {
            expiresIn: process.env.JWT_EXPIRE_IN as StringValue
        },
    }),
);