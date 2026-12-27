import { Configuration } from '@tsed/di';
import '@tsed/platform-express';
import '@tsed/config';
import { withOptions } from '@tsed/config';
import { DotEnvsConfigSource } from '@tsed/config/dotenv';
import { ChannelsController } from './controllers/channels.controller.js';

@Configuration({
  extends: [
    withOptions(DotEnvsConfigSource, {
      path: process.cwd(),
      priority: 1,
    }),
  ],
  httpPort: process.env.PORT ? Number(process.env.PORT) : 3000,
  mount: {
    '/': [ChannelsController],
  },
  componentsScan: [],
})
export class Server {
  constructor() {}
}
