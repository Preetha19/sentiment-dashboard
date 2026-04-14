import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';

const SENTIMENT_COLORS = {
  POSITIVE: '#22c55e',
  NEGATIVE: '#ef4444',
  NEUTRAL: '#64748b',
  MIXED: '#eab308',
};

@Component({
  selector: 'app-sentiment-donut',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <article
      class="bg-white rounded-xl p-5 shadow-card border border-gray-100"
      aria-labelledby="donut-title"
    >
      <h2 id="donut-title" class="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <span class="inline-block w-2 h-2 rounded-full bg-amber-500" aria-hidden="true"></span>
        Sentiment Distribution
      </h2>

      <div
        class="chart-container"
        role="img"
        [attr.aria-label]="chartAriaLabel()"
        style="height: 260px;"
      >
        <canvas
          baseChart
          [data]="chartData()"
          [options]="chartOptions"
          type="doughnut"
        ></canvas>
      </div>

      <!-- Accessible legend -->
      <ul class="flex flex-wrap justify-center gap-3 mt-4" role="list" aria-label="Sentiment legend">
        @for (item of legendItems(); track item.label) {
          <li class="flex items-center gap-1.5 text-xs text-gray-600">
            <span
              class="inline-block w-3 h-3 rounded-full"
              [style.background-color]="item.color"
              aria-hidden="true"
            ></span>
            {{ item.label }}: <strong>{{ item.count }}</strong>
          </li>
        }
      </ul>
    </article>
  `,
})
export class SentimentDonutComponent {
  private readonly filterService = inject(SentimentFilterService);

  readonly chartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => ` ${ctx.label}: ${ctx.parsed} comments`,
        },
      },
    },
    cutout: '65%',
  };

  readonly chartData = computed((): ChartData<'doughnut'> => {
    const kpi = this.filterService.kpiSummary();
    const total = this.filterService.filteredComments().length;
    const counts = {
      POSITIVE: Math.round((kpi.positivePercent / 100) * total),
      NEGATIVE: Math.round((kpi.negativePercent / 100) * total),
      NEUTRAL: Math.round((kpi.neutralPercent / 100) * total),
      MIXED: Math.round((kpi.mixedPercent / 100) * total),
    };
    return {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: Object.values(SENTIMENT_COLORS),
        borderWidth: 2,
        borderColor: '#fff',
        hoverBorderWidth: 3,
      }],
    };
  });

  readonly legendItems = computed(() => {
    const kpi = this.filterService.kpiSummary();
    const total = this.filterService.filteredComments().length;
    return (['POSITIVE', 'NEGATIVE', 'NEUTRAL', 'MIXED'] as const).map(label => ({
      label,
      color: SENTIMENT_COLORS[label],
      count: Math.round(({ POSITIVE: kpi.positivePercent, NEGATIVE: kpi.negativePercent, NEUTRAL: kpi.neutralPercent, MIXED: kpi.mixedPercent }[label] / 100) * total),
    }));
  });

  readonly chartAriaLabel = computed(() => {
    const kpi = this.filterService.kpiSummary();
    return `Sentiment distribution doughnut chart. Positive: ${kpi.positivePercent}%, Negative: ${kpi.negativePercent}%, Neutral: ${kpi.neutralPercent}%, Mixed: ${kpi.mixedPercent}%`;
  });
}
