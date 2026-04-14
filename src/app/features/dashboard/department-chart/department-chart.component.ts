import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { ChartData, ChartOptions } from 'chart.js';
import { SentimentFilterService, DepartmentGrouping } from '../../../core/services/sentiment-filter.service';

const CHART_COLORS = {
  positive: 'rgba(34, 197, 94, 0.8)',
  negative: 'rgba(239, 68, 68, 0.8)',
  neutral: 'rgba(100, 116, 139, 0.8)',
  mixed: 'rgba(234, 179, 8, 0.8)',
};

@Component({
  selector: 'app-department-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, BaseChartDirective, MatButtonToggleModule, FormsModule],
  template: `
    <article
      class="bg-white rounded-xl p-5 shadow-card border border-gray-100"
      aria-labelledby="dept-chart-title"
    >
      <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 id="dept-chart-title" class="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <span class="inline-block w-2 h-2 rounded-full bg-orange-500" aria-hidden="true"></span>
          Sentiment by Group
        </h2>
        <mat-button-toggle-group
          [ngModel]="grouping()"
          (ngModelChange)="onGroupingChange($event)"
          aria-label="Select department grouping"
          class="text-xs"
        >
          <mat-button-toggle value="businessUnit" aria-label="Group by business unit">Business Unit</mat-button-toggle>
          <mat-button-toggle value="department" aria-label="Group by department">Department</mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      <div
        class="chart-container"
        role="img"
        [attr.aria-label]="chartAriaLabel()"
        style="height: 300px;"
      >
        <canvas
          baseChart
          [data]="chartData()"
          [options]="chartOptions"
          type="bar"
        ></canvas>
      </div>
    </article>
  `,
})
export class DepartmentChartComponent {
  private readonly filterService = inject(SentimentFilterService);

  readonly grouping = this.filterService.departmentGrouping;

  readonly chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: { font: { size: 11 } },
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        ticks: { font: { size: 10 } },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 10 } },
      },
    },
  };

  readonly chartData = computed((): ChartData<'bar'> => {
    const data = this.filterService.departmentData();
    return {
      labels: data.map(d => d.label),
      datasets: [
        {
          label: 'Positive',
          data: data.map(d => d.positive),
          backgroundColor: CHART_COLORS.positive,
          stack: 'sentiment',
        },
        {
          label: 'Negative',
          data: data.map(d => d.negative),
          backgroundColor: CHART_COLORS.negative,
          stack: 'sentiment',
        },
        {
          label: 'Neutral',
          data: data.map(d => d.neutral),
          backgroundColor: CHART_COLORS.neutral,
          stack: 'sentiment',
        },
        {
          label: 'Mixed',
          data: data.map(d => d.mixed),
          backgroundColor: CHART_COLORS.mixed,
          stack: 'sentiment',
        },
      ],
    };
  });

  readonly chartAriaLabel = computed(() => {
    const data = this.filterService.departmentData();
    const grouping = this.grouping();
    const label = grouping === 'businessUnit' ? 'business unit' : 'department';
    return `Stacked bar chart showing sentiment breakdown by ${label} across ${data.length} groups.`;
  });

  onGroupingChange(value: DepartmentGrouping): void {
    this.filterService.setDepartmentGrouping(value);
  }
}
