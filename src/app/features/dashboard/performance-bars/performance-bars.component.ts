import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';

@Component({
  selector: 'app-performance-bars',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule],
  template: `
    <article
      class="bg-white rounded-xl p-5 shadow-card border border-gray-100 h-full"
      aria-labelledby="perf-bars-title"
    >
      <h2
        id="perf-bars-title"
        class="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-5"
      >
        <mat-icon class="text-blue-900 text-lg" aria-hidden="true">trending_up</mat-icon>
        Today's Performance
      </h2>

      <div class="space-y-4">
        @for (row of barData(); track row.label) {
          <div
            class="flex items-center gap-3"
            role="group"
            [attr.aria-label]="row.label + ': ' + row.total + ' comments'"
          >
            <span class="text-xs text-gray-500 w-14 text-right flex-shrink-0">{{ row.label }}</span>
            <div class="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
              <div
                class="h-full rounded-full bg-gradient-to-r from-blue-800 to-indigo-600 transition-all duration-700"
                [style.width.%]="row.width"
                role="progressbar"
                [attr.aria-valuenow]="row.total"
                aria-valuemin="0"
                [attr.aria-valuemax]="maxTotal()"
              ></div>
            </div>
            <span class="text-xs font-semibold text-gray-700 w-8 text-right flex-shrink-0">
              {{ row.total }}
            </span>
          </div>
        }
      </div>
    </article>
  `,
})
export class PerformanceBarsComponent {
  private readonly filterService = inject(SentimentFilterService);

  readonly maxTotal = computed(() => {
    const data = this.filterService.trendData();
    return Math.max(...data.map(d => d.positive + d.negative + d.neutral + d.mixed), 1);
  });

  readonly barData = computed(() => {
    const data = this.filterService.trendData();
    const max = this.maxTotal();
    return data.map(d => {
      const total = d.positive + d.negative + d.neutral + d.mixed;
      return { label: d.label, total, width: Math.round((total / max) * 100) };
    });
  });
}
