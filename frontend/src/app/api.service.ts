import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface Message {
  id: number;
  channel_id: number;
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

  private readonly base = environment.apiUrl;

  getMessages(channelId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.base}/channels/${channelId}/messages`);
  }

  getChannels(userId: number): Observable<Channel[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<Channel[]>(`${this.base}/channels`, { params });
  }
}
