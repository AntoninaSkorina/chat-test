import { Controller, Get, PathParams, QueryParams } from '@tsed/common';
import { inject } from '@tsed/di';
import { ChannelsService } from '../services/channels.service.js';

@Controller('/api/channels')
export class ChannelsController {
  private readonly channelsService = inject(ChannelsService);

  @Get('/:channelId/messages')
  async getMessages(@PathParams('channelId') channelId: number) {
    try {
      return this.channelsService.getActiveMessages(channelId);
    } catch (err) {
      console.log(err);
    }
  }

  @Get('/')
  async getChannels(@QueryParams('userId') userId?: number) {
    if (!userId) {
      throw new Error('userId is required');
    }
    try {
      return this.channelsService.getChannelsWithUnread(userId);
    } catch (err) {
      console.log(err);
    }
  }
}
