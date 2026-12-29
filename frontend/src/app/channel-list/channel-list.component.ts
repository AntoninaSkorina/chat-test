import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Channel } from '../api.service';
import { MessageListComponent } from '../message-list/message-list.component';
import { interval, Subscription, startWith, switchMap, catchError, of } from 'rxjs';
import { SafeTextPipe } from '../pipes/safe-text.pipe';

@Component({
  selector: 'app-channel-list',
  standalone: true,
  imports: [CommonModule, MessageListComponent, SafeTextPipe],
  templateUrl: './channel-list.component.html',
  styleUrls: ['./channel-list.component.scss'],
})
export class ChannelListComponent implements OnInit, OnDestroy {
  private readonly api = inject(ApiService);

  readonly channels = signal<Channel[]>([]);
  readonly selectedChannelId = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly userId = 1; // one of the sample user IDs from seed.sql: 1, 2, 3

  private pollSub?: Subscription;

  ngOnInit(): void {
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
  }

  selectChannel(id: number): void {
    this.selectedChannelId.set(id);
  }

  private startPolling(): void {
    this.pollSub = interval(3000)
      .pipe(
        startWith(0),
        switchMap(() =>
          this.api.getChannels(this.userId).pipe(
            catchError(() => {
              this.error.set('Failed to load channels');
              return of(null);
            }),
          ),
        ),
      )
      .subscribe((chs) => {
        if (chs === null) {
          return; // keep the previous list on error
        }
        this.error.set(null);
        this.channels.set(chs);
      });
  }
}
