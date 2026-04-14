import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';

interface KpiCard {
  readonly label: string;
  readonly value: string;
  readonly icon: string;
  readonly subtitle: string;
  readonly trend: string;
  readonly trendUp: boolean;
  readonly gradient: string;
}

@Component({
  selector: 'app-kpi-cards',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule],
  template: `
    <section class="grid grid-cols-2 xl:grid-cols-4 gap-4" aria-label="Key performance indicators">
      @for (card of kpiCards(); track card.label) {
        <article
          class="relative rounded-xl p-5 text-white overflow-hidden animate-fade-in-up"
          [class]="card.gradient"
          [attr.aria-label]="card.label + ': ' + card.value"
        >
          <!-- Decorative background circles -->
          <div
            class="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-white/10 pointer-events-none"
            aria-hidden="true"
          ></div>
          <div
            class="absolute right-2 -bottom-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none"
            aria-hidden="true"
          ></div>

          <div class="relative z-10">
            <div class="bg-white/20 rounded-lg w-9 h-9 flex items-center justify-center mb-4">
              <mat-icon class="text-xl text-white" aria-hidden="true">{{ card.icon }}</mat-icon>
            </div>
            <p class="text-xs font-medium text-white/80 mb-1">{{ card.label }}</p>
            <p class="text-3xl font-bold tracking-tight" aria-live="polite">{{ card.value }}</p>
            <p class="text-xs text-white/60 mt-1">{{ card.subtitle }}</p>
            <p class="text-xs mt-3 font-semibold text-white/90">{{ card.trend }}</p>
          </div>
        </article>
      }
    </section>
  `,
})
export class KpiCardsComponent {
  private readonly filterService = inject(SentimentFilterService);

  private readonly avgScore = computed(() => {
    const comments = this.filterService.filteredComments();
    if (!comments.length) return '0%';
    const avg = comments.reduce((sum, c) => sum + c.positiveScore, 0) / comments.length;
    return (avg * 100).toFixed(0) + '%';
  });

  readonly kpiCards = computed((): KpiCard[] => {
    const kpi = this.filterService.kpiSummary();
    return [
      {
        label: 'Total Comments',
        value: kpi.totalComments.toLocaleString(),
        icon: 'comment',
        subtitle: 'Total analyzed comments',
        trend: '↑ +5.2% vs last period',
        trendUp: true,
        gradient: 'bg-gradient-to-br from-purple-500 to-indigo-700',
      },
      {
        label: 'Positive Rate',
        value: `${kpi.positivePercent}%`,
        icon: 'sentiment_satisfied',
        subtitle: 'Positive sentiment rate',
        trend: kpi.positivePercent > 40 ? '↑ +2.1% vs last period' : '↓ -1.5% vs last period',
        trendUp: kpi.positivePercent > 40,
        gradient: 'bg-gradient-to-br from-pink-400 to-rose-600',
      },
      {
        label: 'Avg Positive Score',
        value: this.avgScore(),
        icon: 'analytics',
        subtitle: 'Average confidence score',
        trend: '↑ +3.0% vs last period',
        trendUp: true,
        gradient: 'bg-gradient-to-br from-blue-400 to-cyan-600',
      },
      {
        label: 'Clean Data Rate',
        value: `${(100 - kpi.errorRate).toFixed(1)}%`,
        icon: 'verified',
        subtitle: 'Error-free processing rate',
        trend: kpi.errorRate < 15 ? '↑ +1.2% vs last period' : '↓ -0.8% vs last period',
        trendUp: kpi.errorRate < 15,
        gradient: 'bg-gradient-to-br from-emerald-400 to-teal-600',
      },
    ];
  });
}
