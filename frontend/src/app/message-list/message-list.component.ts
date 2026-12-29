import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  OnChanges,
  SimpleChanges,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Message } from '../api.service';
import { IsBase64ImagePipe } from '../pipes/is-base64-image.pipe';
import { interval, Subscription, switchMap, startWith, catchError, of } from 'rxjs';
import { SafeTextPipe } from '../pipes/safe-text.pipe';

@Component({
  selector: 'app-message-list',
  standalone: true,
  imports: [CommonModule, IsBase64ImagePipe, SafeTextPipe],
  templateUrl: './message-list.component.html',
  styleUrls: ['./message-list.component.scss'],
})
export class MessageListComponent implements OnInit, OnChanges, OnDestroy {
  @Input() channelId!: number;

  private readonly api = inject(ApiService);

  private readonly messages = signal<Message[]>([]);

  // Reactive "now" signal: updated every second so `visibleMessages` recomputes
  // even if no new messages arrive from the server.
  readonly now = signal(Date.now());

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly visibleMessages = computed(() => {
    const currentTime = this.now();
    return this.messages().filter((m) => new Date(m.expires_at).getTime() > currentTime);
  });

  private pollSub?: Subscription;
  private clockSub?: Subscription;

  ngOnInit(): void {
    this.startClock();
    this.startPolling();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['channelId'] && !changes['channelId'].firstChange) {
      this.messages.set([]);
      this.loading.set(true);
      this.error.set(null);
      this.startPolling();
    }
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
    this.clockSub?.unsubscribe();
  }

  private startClock(): void {
    // Tick every second to keep `now` fresh.
    this.clockSub = interval(1000).subscribe(() => {
      this.now.set(Date.now());
    });
  }

  private startPolling(): void {
    this.pollSub?.unsubscribe();

    this.pollSub = interval(3000)
      .pipe(
        startWith(0),
        switchMap(() =>
          this.api.getMessages(this.channelId).pipe(
            catchError(() => {
              this.error.set('Failed to load messages');
              this.loading.set(false);
              return of(null); // keep existing messages on error
            }),
          ),
        ),
      )
      .subscribe((msgs) => {
        if (msgs === null) {
          return;
        }
        this.error.set(null);
        this.loading.set(false);
        this.messages.set(msgs);
      });
  }
}
