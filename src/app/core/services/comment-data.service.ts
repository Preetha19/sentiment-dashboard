import { Injectable, signal, computed } from '@angular/core';
import { Comment, SentimentLabel } from '../models/comment.model';

const SENTIMENTS: SentimentLabel[] = ['POSITIVE', 'NEGATIVE', 'NEUTRAL', 'MIXED'];
const ARTICLE_TYPES = ['Blog', 'News', 'Research', 'Opinion', 'Tutorial'];
const BUSINESS_UNITS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Product', 'Legal'];
const DEPARTMENTS = ['Frontend', 'Backend', 'DevOps', 'QA', 'Design', 'Data Science', 'Security'];
const ARTICLE_NAMES = [
  'Introduction to Machine Learning',
  'Angular Best Practices 2024',
  'Cloud Migration Strategies',
  'Agile in the Enterprise',
  'Zero Trust Security Model',
  'Building Scalable APIs',
  'UX Design Principles',
  'Kubernetes Orchestration',
  'Data Governance Framework',
  'Remote Work Culture',
];

function generateId(prefix: string, index: number): string {
  return `${prefix}-${String(index).padStart(4, '0')}`;
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomScore(): number {
  return Math.round(Math.random() * 100) / 100;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function buildComment(index: number): Comment {
  const sentiment = randomElement(SENTIMENTS);
  const positiveScore = sentiment === 'POSITIVE' ? 0.7 + randomScore() * 0.3 : randomScore() * 0.4;
  const negativeScore = sentiment === 'NEGATIVE' ? 0.7 + randomScore() * 0.3 : randomScore() * 0.4;
  const neutralScore = sentiment === 'NEUTRAL' ? 0.6 + randomScore() * 0.4 : randomScore() * 0.3;
  const hasError = Math.random() < 0.12;
  const articleName = randomElement(ARTICLE_NAMES);

  return {
    commentId: generateId('CMT', index),
    articleId: generateId('ART', Math.floor(index / 5)),
    commentText: `This is a sample comment #${index} about the article. The content discusses various aspects of the topic in detail.`,
    articlePostedDate: randomDate(new Date('2023-01-01'), new Date('2024-01-01')),
    neutralScore,
    positiveScore,
    negativeScore,
    sentiment,
    commentDate: randomDate(new Date('2024-01-01'), new Date('2024-12-31')),
    errorCategory: hasError ? randomElement(['PARSING_ERROR', 'VALIDATION_ERROR', 'TIMEOUT', 'API_ERROR']) : null,
    userName: `user${index}@example.com`.split('@')[0],
    userMailId: `user${index}@example.com`,
    articleName,
    articleType: randomElement(ARTICLE_TYPES),
    articleUrl: `https://example.com/articles/${generateId('art', Math.floor(index / 5))}`,
    errorInfo: hasError ? `Error occurred during processing at step ${index % 5 + 1}` : null,
    userBusinessUnit: randomElement(BUSINESS_UNITS),
    userManagerLevelCode: randomElement(['L1', 'L2', 'L3', 'L4', 'L5']),
    userJobGroup: randomElement(['IC', 'MANAGER', 'DIRECTOR', 'VP']),
    userEmployeeFunction: randomElement(['Technology', 'Business', 'Operations', 'Support']),
    userIsContractor: Math.random() < 0.2,
    userCompany: randomElement(['Acme Corp', 'TechCo', 'InnovateCo', 'GlobalTech']),
    userDepartment: randomElement(DEPARTMENTS),
  };
}

function generateMockData(count: number): readonly Comment[] {
  // Use a seeded approach for deterministic test data
  const comments: Comment[] = [];
  for (let i = 0; i < count; i++) {
    comments.push(buildComment(i));
  }
  return Object.freeze(comments);
}

@Injectable({ providedIn: 'root' })
export class CommentDataService {
  private readonly _allComments = signal<readonly Comment[]>(generateMockData(75));

  readonly allComments = this._allComments.asReadonly();

  readonly uniqueArticleTypes = computed(() =>
    [...new Set(this._allComments().map(c => c.articleType))].sort()
  );

  readonly uniqueBusinessUnits = computed(() =>
    [...new Set(this._allComments().map(c => c.userBusinessUnit))].sort()
  );

  readonly uniqueDepartments = computed(() =>
    [...new Set(this._allComments().map(c => c.userDepartment))].sort()
  );

  /**
   * Replaces in-memory data with data fetched from a real HTTP source.
   * Swap this implementation for an HttpClient-based version in production.
   */
  loadFromApi(comments: readonly Comment[]): void {
    this._allComments.set(comments);
  }
}
