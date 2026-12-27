import { Injectable } from '@tsed/di';
import { Pool } from 'pg';

@Injectable()
export class ChannelsService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
  }

  async getActiveMessages(channelId: number) {
    const result = await this.pool.query(
      `SELECT id, channel_id, type, content, created_at, expires_at
       FROM messages
       WHERE channel_id = $1 AND expires_at > NOW()
       ORDER BY created_at ASC`,
      [channelId],
    );
    return result.rows;
  }

  async getChannelsWithUnread(userId: number) {
    const result = await this.pool.query(
      `SELECT
         c.id,
         c.name,
         latest.content AS latest_message_content,
         latest.type AS latest_message_type,
         latest.created_at AS latest_message_created_at,
         COALESCE(unread.cnt, 0) AS unread_count
       FROM channels c
       LEFT JOIN LATERAL (
         SELECT m.content, m.type, m.created_at
         FROM messages m
         WHERE m.channel_id = c.id AND m.expires_at > NOW()
         ORDER BY m.created_at DESC
         LIMIT 1
       ) latest ON TRUE
       LEFT JOIN LATERAL (
         SELECT COUNT(*)::int AS cnt
         FROM messages m
         WHERE m.channel_id = c.id
           AND m.expires_at > NOW()
           AND NOT EXISTS (
             SELECT 1 FROM message_reads mr
             WHERE mr.message_id = m.id AND mr.user_id = $1
           )
       ) unread ON TRUE
       ORDER BY c.name`,
      [userId],
    );
    return result.rows;
  }
}
