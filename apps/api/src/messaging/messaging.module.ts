import { Global, Module } from '@nestjs/common';
import { DevMessageGatewayService } from './dev-message-gateway.service.js';
import { MESSAGE_GATEWAY } from './message-gateway.interface.js';

@Global()
@Module({
  providers: [
    DevMessageGatewayService,
    {
      provide: MESSAGE_GATEWAY,
      useExisting: DevMessageGatewayService,
    },
  ],
  exports: [MESSAGE_GATEWAY, DevMessageGatewayService],
})
export class MessagingModule {}
