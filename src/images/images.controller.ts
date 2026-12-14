import { Controller, Get, Param, StreamableFile, NotFoundException } from '@nestjs/common';
import { createReadStream, existsSync } from 'fs';
import { join } from 'path';

@Controller('images')
export class ImagesController {
    @Get(':name')
    getImage(@Param('name') name: string): StreamableFile {
        const path = join(process.cwd(), 'uploads', name);

        if (!existsSync(path)) {
            throw new NotFoundException('Файл не найден');
        }

        const stream = createReadStream(path);

        return new StreamableFile(stream, {
            type: 'image/png',
            disposition: 'inline; filename="' + name + '"',
        });
    }
}