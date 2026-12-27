import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Message {
  id: number;
  channel_id: number;
  user_id: string;
  content: string;
  type: 'text' | 'image';
  created_at: string;
  expires_at: string;
}

export interface Channel {
  id: number;
  name: string;
  latest_message_content: string | null;
  latest_message_type: 'text' | 'image' | null;
  latest_message_created_at: string | null;
  unread_count: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  // in dev: NG_APP_API_URL not set → '/api' is used → Vite proxy.
  // in prod: NG_APP_API_URL is set → absolute URL is used.
  private readonly base = import.meta.env.NG_APP_API_URL
    ? `${import.meta.env.NG_APP_API_URL}/api`
    : '/api';

  getMessages(channelId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.base}/channels/${channelId}/messages`);
  }

  getChannels(userId: number): Observable<Channel[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<Channel[]>(`${this.base}/channels`, { params });
  }
}
