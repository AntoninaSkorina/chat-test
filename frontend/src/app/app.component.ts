import { Component } from '@angular/core';
import { ChannelListComponent } from './channel-list/channel-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ChannelListComponent],
  template: `
    <div class="container-fluid py-3">
      <h4 class="mb-3">Chat</h4>
      <app-channel-list />
    </div>
  `,
})
export class AppComponent {}
