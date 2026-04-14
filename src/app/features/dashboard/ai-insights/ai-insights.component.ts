import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SentimentInsightsService } from '../../../core/services/sentiment-insights.service';
import { Insight } from '../../../core/models/comment.model';

@Component({
  selector: 'app-ai-insights',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule],
  template: `
    <section aria-labelledby="insights-title" class="bg-white rounded-xl p-5 shadow-card border border-gray-100">
      <h2 id="insights-title" class="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-4">
        <mat-icon class="text-blue-900" aria-hidden="true">psychology</mat-icon>
        AI-Powered Insights
        <span class="ml-1 text-xs font-normal text-gray-400">
          Smart recommendations to improve sentiment performance
        </span>
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        @for (insight of insights(); track insight.title) {
          <div class="rounded-lg border p-4 space-y-2" [class]="cardClass(insight.type)">
            <div class="flex items-center gap-2">
              <span
                class="w-2.5 h-2.5 rounded-full flex-shrink-0"
                [class]="dotClass(insight.type)"
                aria-hidden="true"
              ></span>
              <p class="text-sm font-semibold text-gray-800">{{ insight.title }}</p>
            </div>
            <p class="text-xs text-gray-600 leading-relaxed">{{ insight.description }}</p>
            <button class="text-xs font-semibold" [class]="linkClass(insight.type)">
              {{ insight.actionLabel }}
            </button>
          </div>
        }
      </div>
    </section>
  `,
})
export class AiInsightsComponent {
  private readonly insightsService = inject(SentimentInsightsService);
  readonly insights = this.insightsService.insights;

  cardClass(type: Insight['type']): string {
    return type === 'success'
      ? 'bg-green-50 border-green-100'
      : type === 'warning'
        ? 'bg-orange-50 border-orange-100'
        : 'bg-blue-50 border-blue-100';
  }

  dotClass(type: Insight['type']): string {
    return type === 'success'
      ? 'bg-green-500'
      : type === 'warning'
        ? 'bg-orange-500'
        : 'bg-blue-500';
  }

  linkClass(type: Insight['type']): string {
    return type === 'success'
      ? 'text-green-700 hover:underline'
      : type === 'warning'
        ? 'text-orange-700 hover:underline'
        : 'text-blue-700 hover:underline';
  }
}
