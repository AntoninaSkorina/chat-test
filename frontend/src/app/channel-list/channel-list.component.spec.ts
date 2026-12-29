import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ChannelListComponent } from './channel-list.component';
import { ApiService, Channel } from '../api.service';
import { of, throwError } from 'rxjs';

describe('ChannelListComponent', () => {
  let component: ChannelListComponent;
  let fixture: ComponentFixture<ChannelListComponent>;
  let apiSpy: jasmine.SpyObj<ApiService>;

  const channels: Channel[] = [
    {
      id: 1,
      name: 'General',
      latest_message_content: 'Hello',
      latest_message_type: 'text',
      latest_message_created_at: '2026-12-27T10:00:00Z',
      unread_count: 2,
    },
    {
      id: 2,
      name: 'Random',
      latest_message_content: null,
      latest_message_type: null,
      latest_message_created_at: null,
      unread_count: 0,
    },
  ];

  beforeEach(async () => {
    apiSpy = jasmine.createSpyObj('ApiService', ['getChannels']);
    apiSpy.getChannels.and.returnValue(of(channels));

    await TestBed.configureTestingModule({
      imports: [ChannelListComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ApiService, useValue: apiSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ChannelListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads channels on init', () => {
    expect(apiSpy.getChannels).toHaveBeenCalledWith(component.userId);
    expect(component.channels().length).toBe(2);
  });

  it('selects a channel when clicked', () => {
    component.selectChannel(2);
    expect(component.selectedChannelId()).toBe(2);
  });

  it('shows error but keeps channels when the request fails', () => {
    apiSpy.getChannels.and.returnValue(throwError(() => new Error('fail')));
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.error()).toBe('Failed to load channels');
    expect(component.channels().length).toBe(2);
  });
});
