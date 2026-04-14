import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';

const ROW_COLORS = [
  'bg-green-500',
  'bg-blue-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-teal-500',
];

@Component({
  selector: 'app-article-performance',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule],
  template: `
    <article
      class="bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden"
      aria-labelledby="article-perf-title"
    >
      <div class="px-5 py-4 border-b border-gray-100">
        <h2
          id="article-perf-title"
          class="text-sm font-semibold text-gray-800 flex items-center gap-2"
        >
          <mat-icon class="text-blue-900" aria-hidden="true">bar_chart</mat-icon>
          Article Performance
        </h2>
      </div>

      <div class="divide-y divide-gray-50">
        @for (row of topArticles(); track row.articleId; let i = $index) {
          <div class="px-5 py-4">
            <div class="flex items-center gap-3 mb-3">
              <span
                class="w-3 h-3 rounded-full flex-shrink-0"
                [class]="rowColor(i)"
                aria-hidden="true"
              ></span>
              <span class="text-sm font-medium text-gray-800 flex-1 truncate">
                {{ row.articleName }}
              </span>
              <div class="flex items-center gap-8 flex-shrink-0">
                <div class="text-center">
                  <p class="text-xs text-gray-400">Comments</p>
                  <p class="text-sm font-bold text-gray-800">{{ row.totalComments }}</p>
                </div>
                <div class="text-center">
                  <p class="text-xs text-gray-400">Success Rate</p>
                  <span
                    class="text-xs font-bold px-2 py-0.5 rounded"
                    [class]="rateClass(row.positivePercent)"
                    [attr.aria-label]="'Success rate: ' + row.positivePercent + ' percent'"
                  >
                    {{ row.positivePercent }}%
                  </span>
                </div>
                <div class="text-center hidden sm:block">
                  <p class="text-xs text-gray-400">Dominant</p>
                  <p class="text-xs font-semibold text-gray-700">{{ row.dominantSentiment }}</p>
                </div>
              </div>
            </div>
            <div class="ml-6 bg-gray-100 rounded-full h-1.5 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-700"
                [class]="rowColor(i)"
                [style.width.%]="row.positivePercent"
                role="progressbar"
                [attr.aria-valuenow]="row.positivePercent"
                aria-valuemin="0"
                aria-valuemax="100"
                [attr.aria-label]="row.articleName + ': ' + row.positivePercent + '% positive'"
              ></div>
            </div>
          </div>
        }
      </div>
    </article>
  `,
})
export class ArticlePerformanceComponent {
  private readonly filterService = inject(SentimentFilterService);

  readonly topArticles = computed(() =>
    [...this.filterService.articleRows()]
      .sort((a, b) => b.totalComments - a.totalComments)
      .slice(0, 6)
  );

  rowColor(index: number): string {
    return ROW_COLORS[index % ROW_COLORS.length];
  }

  rateClass(rate: number): string {
    return rate >= 60
      ? 'bg-green-500 text-white'
      : rate >= 40
        ? 'bg-orange-500 text-white'
        : 'bg-red-500 text-white';
  }
}
