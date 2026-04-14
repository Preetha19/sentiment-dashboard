import { Injectable, computed, inject } from '@angular/core';
import { Insight } from '../models/comment.model';
import { SentimentFilterService } from './sentiment-filter.service';

@Injectable({ providedIn: 'root' })
export class SentimentInsightsService {
  private readonly filterService = inject(SentimentFilterService);

  readonly insights = computed((): Insight[] => {
    const kpi = this.filterService.kpiSummary();
    const articles = [...this.filterService.articleRows()].sort(
      (a, b) => b.positivePercent - a.positivePercent
    );
    const context = this.filterService.dashboardContext();
    const best = articles[0];
    const worst = articles[articles.length - 1];
    const topNegDept = context.topNegativeDepartments[0];

    return [
      {
        type: 'success',
        title: 'Peak Sentiment Detected',
        description: best
          ? `"${best.articleName}" leads with ${best.positivePercent}% positive rate — your top performing content this period.`
          : 'Positive sentiment is strong across all articles.',
        actionLabel: 'View Article →',
      },
      {
        type: 'warning',
        title: 'Low Positive Rate Alert',
        description:
          worst && worst.positivePercent < 40
            ? `"${worst.articleName}" has only ${worst.positivePercent}% positive rate, below your ${kpi.positivePercent}% average. Review content quality or timing.`
            : `Overall negative rate is at ${kpi.negativePercent}%. Monitor articles with high negative comments.`,
        actionLabel: 'View Article →',
      },
      {
        type: 'info',
        title: 'Engagement Opportunity',
        description: topNegDept
          ? `${topNegDept.name} has ${topNegDept.count} negative comments. Targeted follow-up content could improve sentiment by an estimated 20%.`
          : 'Targeting neutral comments with follow-up content could boost positive sentiment by an estimated 15%.',
        actionLabel: 'Enable Feature →',
      },
    ];
  });
}
