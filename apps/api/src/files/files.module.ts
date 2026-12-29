import { Global, Module } from '@nestjs/common';
import { FilesController } from './files.controller.js';
import { S3StorageService } from './s3-storage.service.js';
import {
  NoopDevVirusScanner,
  VIRUS_SCANNER,
} from './virus-scanner.interface.js';

@Global()
@Module({
  controllers: [FilesController],
  providers: [
    S3StorageService,
    {
      provide: VIRUS_SCANNER,
      useClass: NoopDevVirusScanner,
    },
  ],
  exports: [S3StorageService, VIRUS_SCANNER],
})
export class FilesModule {}
