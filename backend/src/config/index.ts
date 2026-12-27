import '@tsed/config';
import { EnvsConfigSource } from '@tsed/config/envs';
import { Configuration } from '@tsed/di';
import { withOptions } from '@tsed/config';

@Configuration({
  extends: [
    withOptions(EnvsConfigSource, {
      validationSchema: undefined,
    }),
  ],
})
export class ServerConfig {}
