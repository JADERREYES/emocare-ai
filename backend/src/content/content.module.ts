// backend/src/content/content.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: 'Content', schema: {} }, // Schema placeholder
        ]),
    ],
    controllers: [ContentController],
    providers: [ContentService],
    exports: [ContentService],
})
export class ContentModule { }