import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { FormsModule } from '@angular/forms';
import { ChartData, ChartOptions } from 'chart.js';
import { SentimentFilterService, TrendGrouping } from '../../../core/services/sentiment-filter.service';

const DATASET_CONFIG = [
  { label: 'Positive', key: 'positive' as const, color: '#22c55e' },
  { label: 'Negative', key: 'negative' as const, color: '#ef4444' },
  { label: 'Neutral', key: 'neutral' as const, color: '#64748b' },
  { label: 'Mixed', key: 'mixed' as const, color: '#eab308' },
];

@Component({
  selector: 'app-sentiment-trend',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, BaseChartDirective, MatButtonToggleModule, FormsModule],
  template: `
    <article
      class="bg-white rounded-xl p-5 shadow-card border border-gray-100"
      aria-labelledby="trend-title"
    >
      <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 id="trend-title" class="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <span class="inline-block w-2 h-2 rounded-full bg-amber-400" aria-hidden="true"></span>
          Sentiment Trend
        </h2>
        <mat-button-toggle-group
          [ngModel]="grouping()"
          (ngModelChange)="onGroupingChange($event)"
          aria-label="Select trend time grouping"
          class="text-xs"
        >
          <mat-button-toggle value="week" aria-label="Group by week">Week</mat-button-toggle>
          <mat-button-toggle value="month" aria-label="Group by month">Month</mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <div
        class="chart-container"
        role="img"
        [attr.aria-label]="chartAriaLabel()"
        style="height: 280px;"
      >
        <canvas
          baseChart
          [data]="chartData()"
          [options]="chartOptions"
          type="line"
        ></canvas>
      </div>
    </article>
  `,
})
export class SentimentTrendComponent {
  private readonly filterService = inject(SentimentFilterService);

  readonly grouping = this.filterService.trendGrouping;

  readonly chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: { font: { size: 11 } },
      },
      tooltip: { mode: 'index' },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 10 } },
      },
    },
    elements: {
      line: { tension: 0.4 },
      point: { radius: 3, hitRadius: 8 },
    },
  };

  readonly chartData = computed((): ChartData<'line'> => {
    const trendData = this.filterService.trendData();
    return {
      labels: trendData.map(d => d.label),
      datasets: DATASET_CONFIG.map(cfg => ({
        label: cfg.label,
        data: trendData.map(d => d[cfg.key]),
        borderColor: cfg.color,
        backgroundColor: cfg.color + '20',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: cfg.color,
      })),
    };
  });

  readonly chartAriaLabel = computed(() => {
    const data = this.filterService.trendData();
    const grouping = this.grouping();
    return `Sentiment trend line chart grouped by ${grouping} across ${data.length} time periods.`;
  });

  onGroupingChange(value: TrendGrouping): void {
    this.filterService.setTrendGrouping(value);
  }
}
