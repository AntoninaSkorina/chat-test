import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Channel } from '../api.service';
import { MessageListComponent } from '../message-list/message-list.component';

@Component({
  selector: 'app-channel-list',
  standalone: true,
  imports: [CommonModule, MessageListComponent],
  templateUrl: './channel-list.component.html',
  styleUrls: ['./channel-list.component.scss'],
})
export class ChannelListComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly channels = signal<Channel[]>([]);
  readonly selectedChannelId = signal<number | null>(null);
  readonly userId = 1;

  ngOnInit(): void {
    this.api.getChannels(this.userId).subscribe((chs) => {
      this.channels.set(chs);
    });
  }

  selectChannel(id: number): void {
    this.selectedChannelId.set(id);
  }
}
