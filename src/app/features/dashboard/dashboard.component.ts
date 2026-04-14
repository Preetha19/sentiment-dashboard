import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { KpiCardsComponent } from './kpi-cards/kpi-cards.component';
import { AiInsightsComponent } from './ai-insights/ai-insights.component';
import { LiveActivityComponent } from './live-activity/live-activity.component';
import { PerformanceBarsComponent } from './performance-bars/performance-bars.component';
import { ArticlePerformanceComponent } from './article-performance/article-performance.component';

type TimePeriod = 'today' | 'week' | 'month' | 'quarter';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    KpiCardsComponent,
    AiInsightsComponent,
    LiveActivityComponent,
    PerformanceBarsComponent,
    ArticlePerformanceComponent,
  ],
  template: `
    <div class="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      <!-- Dashboard Sub-header -->
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Sentiment Analytics</h2>
          <p class="text-sm text-gray-500 mt-0.5">Real-time insights and performance metrics</p>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <!-- Time period toggle -->
          <div
            class="flex rounded-lg border border-gray-200 overflow-hidden"
            role="group"
            aria-label="Select time period"
          >
            @for (period of timePeriods; track period.value) {
              <button
                class="px-3 py-1.5 text-xs font-medium transition-colors border-r border-gray-200 last:border-0"
                [class]="activePeriod() === period.value
                  ? 'bg-blue-900 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'"
                (click)="setTimePeriod(period.value)"
                [attr.aria-pressed]="activePeriod() === period.value"
              >
                {{ period.label }}
              </button>
            }
          </div>

          <button mat-icon-button aria-label="Export data">
            <mat-icon class="text-gray-500">download</mat-icon>
          </button>
          <button mat-icon-button aria-label="Share dashboard">
            <mat-icon class="text-gray-500">share</mat-icon>
          </button>
        </div>
      </div>

      <!-- KPI Gradient Cards -->
      <app-kpi-cards />

      <!-- AI-Powered Insights -->
      <app-ai-insights />

      <!-- Live Activity + Performance Bars -->
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div class="lg:col-span-2">
          <app-live-activity />
        </div>
        <div class="lg:col-span-3">
          <app-performance-bars />
        </div>
      </div>

      <!-- Article Performance -->
      <app-article-performance />

    </div>
  `,
})
export class DashboardComponent {
  readonly activePeriod = signal<TimePeriod>('quarter');

  readonly timePeriods: { label: string; value: TimePeriod }[] = [
    { label: 'Today', value: 'today' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
    { label: 'Quarter', value: 'quarter' },
  ];

  setTimePeriod(period: TimePeriod): void {
    this.activePeriod.set(period);
  }
}
