import { Injectable, signal, computed, inject } from '@angular/core';
import {
  Comment,
  FilterState,
  KpiSummary,
  ArticleRow,
  TrendDataPoint,
  DepartmentChartData,
  SentimentLabel,
  DashboardContext,
} from '../models/comment.model';
import { CommentDataService } from './comment-data.service';

export type TrendGrouping = 'week' | 'month';
export type DepartmentGrouping = 'businessUnit' | 'department';

const EMPTY_FILTER: FilterState = {
  dateFrom: null,
  dateTo: null,
  sentiments: [],
  articleTypes: [],
  businessUnits: [],
  departments: [],
  searchQuery: '',
};

function matchesDateRange(comment: Comment, filter: FilterState): boolean {
  if (filter.dateFrom && comment.commentDate < filter.dateFrom) return false;
  if (filter.dateTo && comment.commentDate > filter.dateTo) return false;
  return true;
}

function matchesMultiSelect(comment: Comment, filter: FilterState): boolean {
  if (filter.sentiments.length > 0 && !filter.sentiments.includes(comment.sentiment)) return false;
  if (filter.articleTypes.length > 0 && !filter.articleTypes.includes(comment.articleType)) return false;
  if (filter.businessUnits.length > 0 && !filter.businessUnits.includes(comment.userBusinessUnit)) return false;
  if (filter.departments.length > 0 && !filter.departments.includes(comment.userDepartment)) return false;
  return true;
}

function matchesSearch(comment: Comment, query: string): boolean {
  if (!query.trim()) return true;
  const lowerQuery = query.toLowerCase();
  return (
    comment.articleName.toLowerCase().includes(lowerQuery) ||
    comment.userName.toLowerCase().includes(lowerQuery)
  );
}

function percentOf(count: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((count / total) * 100 * 10) / 10;
}

function getWeekLabel(date: Date): string {
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay());
  return `W${start.toISOString().slice(0, 10)}`;
}

function getMonthLabel(date: Date): string {
  return date.toLocaleString('default', { month: 'short', year: '2-digit' });
}

function buildTrendPoints(
  comments: readonly Comment[],
  grouping: TrendGrouping
): TrendDataPoint[] {
  const grouped = new Map<string, Record<SentimentLabel, number>>();

  for (const comment of comments) {
    const label = grouping === 'week'
      ? getWeekLabel(comment.commentDate)
      : getMonthLabel(comment.commentDate);

    if (!grouped.has(label)) {
      grouped.set(label, { POSITIVE: 0, NEGATIVE: 0, NEUTRAL: 0, MIXED: 0 });
    }

    const entry = grouped.get(label)!;
    entry[comment.sentiment]++;
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, counts]) => ({
      label,
      positive: counts.POSITIVE,
      negative: counts.NEGATIVE,
      neutral: counts.NEUTRAL,
      mixed: counts.MIXED,
    }));
}

function buildDepartmentData(
  comments: readonly Comment[],
  groupBy: DepartmentGrouping
): DepartmentChartData[] {
  const grouped = new Map<string, Record<SentimentLabel, number>>();

  for (const comment of comments) {
    const key = groupBy === 'businessUnit' ? comment.userBusinessUnit : comment.userDepartment;

    if (!grouped.has(key)) {
      grouped.set(key, { POSITIVE: 0, NEGATIVE: 0, NEUTRAL: 0, MIXED: 0 });
    }

    grouped.get(key)![comment.sentiment]++;
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, counts]) => ({
      label,
      positive: counts.POSITIVE,
      negative: counts.NEGATIVE,
      neutral: counts.NEUTRAL,
      mixed: counts.MIXED,
    }));
}

function buildArticleRows(comments: readonly Comment[]): ArticleRow[] {
  const grouped = new Map<string, Comment[]>();

  for (const comment of comments) {
    const key = comment.articleId;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(comment);
  }

  return [...grouped.entries()].map(([articleId, group]) => {
    const total = group.length;
    const pos = group.filter(c => c.sentiment === 'POSITIVE').length;
    const neg = group.filter(c => c.sentiment === 'NEGATIVE').length;
    const sentimentCounts = { POSITIVE: pos, NEGATIVE: neg, NEUTRAL: 0, MIXED: 0 };
    group.forEach(c => sentimentCounts[c.sentiment]++);
    const dominant = (Object.entries(sentimentCounts) as [SentimentLabel, number][])
      .sort(([, a], [, b]) => b - a)[0][0];

    return {
      articleId,
      articleName: group[0].articleName,
      articleType: group[0].articleType,
      totalComments: total,
      positivePercent: percentOf(pos, total),
      negativePercent: percentOf(neg, total),
      dominantSentiment: dominant,
    };
  });
}

function buildDashboardContext(comments: readonly Comment[]): DashboardContext {
  const total = comments.length;
  const breakdown: Record<SentimentLabel, number> = { POSITIVE: 0, NEGATIVE: 0, NEUTRAL: 0, MIXED: 0 };
  const deptNeg = new Map<string, number>();
  const deptPos = new Map<string, number>();
  const articleTypeMap = new Map<string, Record<SentimentLabel, number>>();
  const contractorStats: Record<SentimentLabel, number> = { POSITIVE: 0, NEGATIVE: 0, NEUTRAL: 0, MIXED: 0 };

  for (const c of comments) {
    breakdown[c.sentiment]++;
    deptNeg.set(c.userDepartment, (deptNeg.get(c.userDepartment) ?? 0) + (c.sentiment === 'NEGATIVE' ? 1 : 0));
    deptPos.set(c.userDepartment, (deptPos.get(c.userDepartment) ?? 0) + (c.sentiment === 'POSITIVE' ? 1 : 0));

    if (!articleTypeMap.has(c.articleType)) {
      articleTypeMap.set(c.articleType, { POSITIVE: 0, NEGATIVE: 0, NEUTRAL: 0, MIXED: 0 });
    }
    articleTypeMap.get(c.articleType)![c.sentiment]++;

    if (c.userIsContractor) contractorStats[c.sentiment]++;
  }

  const sortedNeg = [...deptNeg.entries()].sort(([, a], [, b]) => b - a).slice(0, 5);
  const sortedPos = [...deptPos.entries()].sort(([, a], [, b]) => b - a).slice(0, 5);
  const errorCount = comments.filter(c => c.errorCategory !== null).length;

  return {
    totalComments: total,
    sentimentBreakdown: breakdown,
    topNegativeDepartments: sortedNeg.map(([name, count]) => ({ name, count })),
    topPositiveDepartments: sortedPos.map(([name, count]) => ({ name, count })),
    articleTypeBreakdown: Object.fromEntries(articleTypeMap),
    recentTrend: buildTrendPoints(comments, 'month'),
    errorRate: percentOf(errorCount, total),
    contractorStats,
  };
}

@Injectable({ providedIn: 'root' })
export class SentimentFilterService {
  private readonly dataService = inject(CommentDataService);

  private readonly _filter = signal<FilterState>(EMPTY_FILTER);
  private readonly _trendGrouping = signal<TrendGrouping>('month');
  private readonly _departmentGrouping = signal<DepartmentGrouping>('businessUnit');

  readonly filter = this._filter.asReadonly();
  readonly trendGrouping = this._trendGrouping.asReadonly();
  readonly departmentGrouping = this._departmentGrouping.asReadonly();

  readonly filteredComments = computed(() => {
    const comments = this.dataService.allComments();
    const filter = this._filter();
    return comments.filter(c =>
      matchesDateRange(c, filter) &&
      matchesMultiSelect(c, filter) &&
      matchesSearch(c, filter.searchQuery)
    );
  });

  readonly kpiSummary = computed((): KpiSummary => {
    const comments = this.filteredComments();
    const total = comments.length;
    const pos = comments.filter(c => c.sentiment === 'POSITIVE').length;
    const neg = comments.filter(c => c.sentiment === 'NEGATIVE').length;
    const neu = comments.filter(c => c.sentiment === 'NEUTRAL').length;
    const mix = comments.filter(c => c.sentiment === 'MIXED').length;
    const errors = comments.filter(c => c.errorCategory !== null).length;

    return {
      totalComments: total,
      positivePercent: percentOf(pos, total),
      negativePercent: percentOf(neg, total),
      neutralPercent: percentOf(neu, total),
      mixedPercent: percentOf(mix, total),
      errorRate: percentOf(errors, total),
    };
  });

  readonly articleRows = computed(() => buildArticleRows(this.filteredComments()));

  readonly trendData = computed(() =>
    buildTrendPoints(this.filteredComments(), this._trendGrouping())
  );

  readonly departmentData = computed(() =>
    buildDepartmentData(this.filteredComments(), this._departmentGrouping())
  );

  readonly dashboardContext = computed(() =>
    buildDashboardContext(this.filteredComments())
  );

  updateFilter(partial: Partial<FilterState>): void {
    this._filter.update(current => ({ ...current, ...partial }));
  }

  clearFilters(): void {
    this._filter.set(EMPTY_FILTER);
  }

  setTrendGrouping(grouping: TrendGrouping): void {
    this._trendGrouping.set(grouping);
  }

  setDepartmentGrouping(grouping: DepartmentGrouping): void {
    this._departmentGrouping.set(grouping);
  }
}
