import { jest } from '@jest/globals';
import { ChannelsService } from './channels.service.js';

describe('ChannelsService', () => {
  let service: ChannelsService;
  let queryMock: jest.Mock<(sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }>>;

  beforeEach(() => {
    queryMock = jest.fn();
    service = new ChannelsService();
    // Replace the internal pool with a mock.
    (service as unknown as { pool: { query: typeof queryMock } }).pool = {
      query: queryMock,
    };
  });

  it('getActiveMessages queries only non-expired messages for the channel', async () => {
    queryMock.mockResolvedValue({ rows: [{ id: 1 }] });

    const result = await service.getActiveMessages(5);

    expect(queryMock).toHaveBeenCalledTimes(1);
    const [sql, params] = queryMock.mock.calls[0];
    expect(sql).toContain('expires_at > NOW()');
    expect(sql).toContain('channel_id = $1');
    expect(params).toEqual([5]);
    expect(result).toEqual([{ id: 1 }]);
  });

  it('getChannelsWithUnread queries latest active message and unread count', async () => {
    queryMock.mockResolvedValue({ rows: [{ id: 1, unread_count: 3 }] });

    const result = await service.getChannelsWithUnread(1);

    expect(queryMock).toHaveBeenCalledTimes(1);
    const [sql, params] = queryMock.mock.calls[0];
    expect(sql).toContain('LEFT JOIN LATERAL');
    expect(sql).toContain('NOT EXISTS');
    expect(sql).toContain('expires_at > NOW()');
    expect(params).toEqual([1]);
    expect(result).toEqual([{ id: 1, unread_count: 3 }]);
  });

  it('getActiveMessages propagates database errors', async () => {
    queryMock.mockRejectedValue(new Error('db down'));

    await expect(service.getActiveMessages(1)).rejects.toThrow('db down');
  });

  it('getChannelsWithUnread propagates database errors', async () => {
    queryMock.mockRejectedValue(new Error('db down'));

    await expect(service.getChannelsWithUnread(1)).rejects.toThrow('db down');
  });
});
