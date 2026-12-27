import { PlatformExpress } from '@tsed/platform-express';
import { Server } from './server.js';
import { ChannelsService } from './services/channels.service.js';
import { ChannelsController } from './controllers/channels.controller.js';

async function bootstrap() {
  const platform = await PlatformExpress.bootstrap(Server, {
    imports: [ChannelsService, ChannelsController],
  });
  await platform.listen();
  console.log(`Backend running on port ${process.env.PORT || 3000}`);
}

bootstrap();
