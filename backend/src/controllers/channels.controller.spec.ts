import { jest } from '@jest/globals';
import { ChannelsController } from './channels.controller.js';

describe('ChannelsController', () => {
  let controller: ChannelsController;
  let serviceMock: {
    getActiveMessages: jest.Mock<(userId: number) => Promise<unknown[]>>;
    getChannelsWithUnread: jest.Mock<(userId: number) => Promise<unknown[]>>;
  };

  beforeEach(() => {
    serviceMock = {
      getActiveMessages: jest.fn(),
      getChannelsWithUnread: jest.fn(),
    };
    controller = new ChannelsController();
    (controller as unknown as { channelsService: typeof serviceMock }).channelsService =
      serviceMock;
  });

  it('getMessages delegates to service with numeric channelId', async () => {
    serviceMock.getActiveMessages.mockResolvedValue([{ id: 1 }]);

    const result = await controller.getMessages(3);

    expect(serviceMock.getActiveMessages).toHaveBeenCalledWith(3);
    expect(result).toEqual([{ id: 1 }]);
  });

  it('getChannels delegates to service with numeric userId', async () => {
    serviceMock.getChannelsWithUnread.mockResolvedValue([{ id: 1 }]);

    const result = await controller.getChannels(2);

    expect(serviceMock.getChannelsWithUnread).toHaveBeenCalledWith(2);
    expect(result).toEqual([{ id: 1 }]);
  });

  it('getChannels throws when userId is missing', async () => {
    await expect(controller.getChannels()).rejects.toThrow('userId is required');
    expect(serviceMock.getChannelsWithUnread).not.toHaveBeenCalled();
  });
});
