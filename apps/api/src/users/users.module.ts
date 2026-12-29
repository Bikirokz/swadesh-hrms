import { Module } from '@nestjs/common';
import { MeController } from './me.controller.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { UsersImportService } from './users-import.service.js';
import { ApprovalReassignmentHook } from './approval-reassignment.hook.js';
import { DocumentsController } from './documents/documents.controller.js';
import { DocumentsService } from './documents/documents.service.js';

@Module({
  controllers: [MeController, UsersController, DocumentsController],
  providers: [
    UsersService,
    UsersImportService,
    ApprovalReassignmentHook,
    DocumentsService,
  ],
  exports: [UsersService, ApprovalReassignmentHook],
})
export class UsersModule {}
