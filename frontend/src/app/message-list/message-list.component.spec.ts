import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { MessageListComponent } from './message-list.component';
import { ApiService, Message } from '../api.service';
import { of, throwError, NEVER } from 'rxjs';

describe('MessageListComponent', () => {
  let component: MessageListComponent;
  let fixture: ComponentFixture<MessageListComponent>;
  let apiSpy: jasmine.SpyObj<ApiService>;

  const future = new Date(Date.now() + 60_000).toISOString();
  const past = new Date(Date.now() - 60_000).toISOString();

  const messages: Message[] = [
    {
      id: 1,
      channel_id: 1,
      content: 'Hello',
      type: 'text',
      created_at: new Date().toISOString(),
      expires_at: future,
    },
    {
      id: 2,
      channel_id: 1,
      content: 'Expired',
      type: 'text',
      created_at: new Date().toISOString(),
      expires_at: past,
    },
  ];

  beforeEach(async () => {
    apiSpy = jasmine.createSpyObj('ApiService', ['getMessages']);
    apiSpy.getMessages.and.returnValue(of(messages));

    await TestBed.configureTestingModule({
      imports: [MessageListComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ApiService, useValue: apiSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MessageListComponent);
    component = fixture.componentInstance;
    component.channelId = 1;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows only non-expired messages', () => {
    expect(component.visibleMessages().length).toBe(1);
    expect(component.visibleMessages()[0].content).toBe('Hello');
  });

  it('shows empty state when no messages', () => {
    apiSpy.getMessages.and.returnValue(of([]));
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.visibleMessages().length).toBe(0);
    expect(component.loading()).toBeFalse();
  });

  it('shows error state when the request fails', () => {
    apiSpy.getMessages.and.returnValue(throwError(() => new Error('fail')));
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.error()).toBe('Failed to load messages');
  });

  it('resets state when channel changes', () => {
    apiSpy.getMessages.and.returnValue(NEVER);
    component.channelId = 2;
    component.ngOnChanges({
      channelId: {
        previousValue: 1,
        currentValue: 2,
        firstChange: false,
        isFirstChange: () => false,
      },
    });
    expect(component.visibleMessages().length).toBe(0);
    expect(component.loading()).toBeTrue();
  });

  it('removes a message locally after it expires', () => {
  const expiring = new Date(Date.now() + 500).toISOString();
  apiSpy.getMessages.and.returnValue(
    of([
      {
        id: 3,
        channel_id: 1,
        content: 'Soon gone',
        type: 'text',
        created_at: new Date().toISOString(),
        expires_at: expiring,
      },
    ]),
  );
  component.ngOnInit();
  fixture.detectChanges();

  const originalNow = Date.now;
  Date.now = () => originalNow() + 1000;
  component.now.set(Date.now());
  expect(component.visibleMessages().length).toBe(0);
  Date.now = originalNow;
});
});
