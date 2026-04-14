export type SentimentLabel = 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' | 'MIXED';

export interface Comment {
  readonly commentId: string;
  readonly articleId: string;
  readonly commentText: string;
  readonly articlePostedDate: Date;
  readonly neutralScore: number;
  readonly positiveScore: number;
  readonly negativeScore: number;
  readonly sentiment: SentimentLabel;
  readonly commentDate: Date;
  readonly errorCategory: string | null;
  readonly userName: string;
  readonly userMailId: string;
  readonly articleName: string;
  readonly articleType: string;
  readonly articleUrl: string;
  readonly errorInfo: string | null;
  readonly userBusinessUnit: string;
  readonly userManagerLevelCode: string;
  readonly userJobGroup: string;
  readonly userEmployeeFunction: string;
  readonly userIsContractor: boolean;
  readonly userCompany: string;
  readonly userDepartment: string;
}

export interface FilterState {
  readonly dateFrom: Date | null;
  readonly dateTo: Date | null;
  readonly sentiments: SentimentLabel[];
  readonly articleTypes: string[];
  readonly businessUnits: string[];
  readonly departments: string[];
  readonly searchQuery: string;
}

export interface KpiSummary {
  readonly totalComments: number;
  readonly positivePercent: number;
  readonly negativePercent: number;
  readonly neutralPercent: number;
  readonly mixedPercent: number;
  readonly errorRate: number;
}

export interface ArticleRow {
  readonly articleId: string;
  readonly articleName: string;
  readonly articleType: string;
  readonly totalComments: number;
  readonly positivePercent: number;
  readonly negativePercent: number;
  readonly dominantSentiment: SentimentLabel;
}

export interface TrendDataPoint {
  readonly label: string;
  readonly positive: number;
  readonly negative: number;
  readonly neutral: number;
  readonly mixed: number;
}

export interface DepartmentChartData {
  readonly label: string;
  readonly positive: number;
  readonly negative: number;
  readonly neutral: number;
  readonly mixed: number;
}

export interface ChatMessage {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly timestamp: Date;
}

export interface DashboardContext {
  readonly totalComments: number;
  readonly sentimentBreakdown: Record<SentimentLabel, number>;
  readonly topNegativeDepartments: Array<{ name: string; count: number }>;
  readonly topPositiveDepartments: Array<{ name: string; count: number }>;
  readonly articleTypeBreakdown: Record<string, Record<SentimentLabel, number>>;
  readonly recentTrend: TrendDataPoint[];
  readonly errorRate: number;
  readonly contractorStats: Record<SentimentLabel, number>;
}

export interface Insight {
  readonly type: 'success' | 'warning' | 'info';
  readonly title: string;
  readonly description: string;
  readonly actionLabel: string;
}

export interface ActivityEvent {
  readonly id: string;
  readonly articleName: string;
  readonly sentiment: SentimentLabel;
  readonly userName: string;
  readonly minutesAgo: number;
}
