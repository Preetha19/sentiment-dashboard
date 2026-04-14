import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { LiveActivityService } from '../../../core/services/live-activity.service';
import { SentimentLabel } from '../../../core/models/comment.model';

@Component({
  selector: 'app-live-activity',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule],
  template: `
    <article
      class="bg-white rounded-xl p-5 shadow-card border border-gray-100 h-full"
      aria-labelledby="live-activity-title"
    >
      <div class="flex items-center justify-between mb-4">
        <h2
          id="live-activity-title"
          class="text-sm font-semibold text-gray-800 flex items-center gap-2"
        >
          <mat-icon class="text-blue-900 text-lg" aria-hidden="true">bolt</mat-icon>
          Live Activity
        </h2>
        <span
          class="flex items-center gap-1.5 text-xs bg-green-500 text-white px-2.5 py-1 rounded-full font-semibold"
          role="status"
          aria-label="Feed is live"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true"></span>
          LIVE
        </span>
      </div>

      <ul class="space-y-0.5" role="list" aria-label="Recent comment activity">
        @for (event of activity(); track event.id) {
          <li class="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0">
            <span
              class="w-2 h-2 rounded-full flex-shrink-0"
              [class]="dotClass(event.sentiment)"
              aria-hidden="true"
            ></span>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-medium text-gray-700 truncate">
                Comment analyzed — {{ event.articleName }}
              </p>
              <p class="text-xs text-gray-400">{{ event.minutesAgo }} min ago</p>
            </div>
          </li>
        }
      </ul>
    </article>
  `,
})
export class LiveActivityComponent {
  private readonly liveService = inject(LiveActivityService);
  readonly activity = this.liveService.recentActivity;

  dotClass(s: SentimentLabel): string {
    return s === 'POSITIVE'
      ? 'bg-green-500'
      : s === 'NEGATIVE'
        ? 'bg-red-500'
        : s === 'NEUTRAL'
          ? 'bg-slate-400'
          : 'bg-yellow-500';
  }
}
