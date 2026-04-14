import { TestBed } from '@angular/core/testing';
import { SentimentFilterService } from './sentiment-filter.service';
import { CommentDataService } from './comment-data.service';
import { Comment, SentimentLabel } from '../models/comment.model';

function makeComment(overrides: Partial<Comment> = {}): Comment {
  return {
    commentId: 'c-001',
    articleId: 'a-001',
    commentText: 'Test comment',
    articlePostedDate: new Date('2024-01-01'),
    neutralScore: 0.2,
    positiveScore: 0.7,
    negativeScore: 0.1,
    sentiment: 'POSITIVE',
    commentDate: new Date('2024-06-15'),
    errorCategory: null,
    userName: 'alice',
    userMailId: 'alice@example.com',
    articleName: 'Angular Signals Guide',
    articleType: 'Blog',
    articleUrl: 'https://example.com/article',
    errorInfo: null,
    userBusinessUnit: 'Engineering',
    userManagerLevelCode: 'L3',
    userJobGroup: 'IC',
    userEmployeeFunction: 'Technology',
    userIsContractor: false,
    userCompany: 'AcmeCorp',
    userDepartment: 'Frontend',
    ...overrides,
  };
}

describe('SentimentFilterService', () => {
  let service: SentimentFilterService;
  let dataService: CommentDataService;

  const testComments: Comment[] = [
    makeComment({ commentId: 'c-001', sentiment: 'POSITIVE', userDepartment: 'Frontend', userBusinessUnit: 'Engineering', articleType: 'Blog', commentDate: new Date('2024-03-10') }),
    makeComment({ commentId: 'c-002', sentiment: 'NEGATIVE', userDepartment: 'Backend', userBusinessUnit: 'Marketing', articleType: 'News', commentDate: new Date('2024-07-20'), errorCategory: 'API_ERROR', userName: 'bob', articleName: 'Cloud Migration' }),
    makeComment({ commentId: 'c-003', sentiment: 'NEUTRAL', userDepartment: 'DevOps', userBusinessUnit: 'Engineering', articleType: 'Blog', commentDate: new Date('2024-11-05') }),
    makeComment({ commentId: 'c-004', sentiment: 'MIXED', userDepartment: 'Frontend', userBusinessUnit: 'Sales', articleType: 'Research', commentDate: new Date('2024-01-01'), errorCategory: 'PARSING_ERROR' }),
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SentimentFilterService);
    dataService = TestBed.inject(CommentDataService);
    dataService.loadFromApi(testComments);
    service.clearFilters();
  });

  describe('filteredComments', () => {
    it('should return all comments when no filters are set', () => {
      expect(service.filteredComments().length).toBe(4);
    });

    it('should filter by sentiment', () => {
      service.updateFilter({ sentiments: ['POSITIVE'] });

      const results = service.filteredComments();

      expect(results.length).toBe(1);
      expect(results[0].commentId).toBe('c-001');
    });

    it('should filter by multiple sentiments', () => {
      service.updateFilter({ sentiments: ['POSITIVE', 'NEGATIVE'] });

      const results = service.filteredComments();

      expect(results.length).toBe(2);
    });

    it('should filter by article type', () => {
      service.updateFilter({ articleTypes: ['Blog'] });

      const results = service.filteredComments();

      expect(results.length).toBe(2);
      results.forEach(c => expect(c.articleType).toBe('Blog'));
    });

    it('should filter by date range', () => {
      service.updateFilter({
        dateFrom: new Date('2024-06-01'),
        dateTo: new Date('2024-12-31'),
      });

      const results = service.filteredComments();

      expect(results.length).toBe(2);
    });

    it('should filter by date from only', () => {
      service.updateFilter({ dateFrom: new Date('2024-10-01') });

      const results = service.filteredComments();

      expect(results.length).toBe(1);
      expect(results[0].commentId).toBe('c-003');
    });

    it('should filter by search query on article name', () => {
      service.updateFilter({ searchQuery: 'Cloud' });

      const results = service.filteredComments();

      expect(results.length).toBe(1);
      expect(results[0].commentId).toBe('c-002');
    });

    it('should filter by search query on user name', () => {
      service.updateFilter({ searchQuery: 'bob' });

      const results = service.filteredComments();

      expect(results.length).toBe(1);
      expect(results[0].userName).toBe('bob');
    });

    it('should be case-insensitive for search query', () => {
      service.updateFilter({ searchQuery: 'CLOUD' });

      expect(service.filteredComments().length).toBe(1);
    });

    it('should filter by department', () => {
      service.updateFilter({ departments: ['Frontend'] });

      const results = service.filteredComments();

      expect(results.length).toBe(2);
      results.forEach(c => expect(c.userDepartment).toBe('Frontend'));
    });

    it('should filter by business unit', () => {
      service.updateFilter({ businessUnits: ['Engineering'] });

      const results = service.filteredComments();

      expect(results.length).toBe(2);
    });

    it('should combine multiple filter criteria', () => {
      service.updateFilter({ sentiments: ['POSITIVE', 'NEUTRAL'], departments: ['Frontend'] });

      const results = service.filteredComments();

      expect(results.length).toBe(1);
      expect(results[0].commentId).toBe('c-001');
    });

    it('should return empty array when no comments match', () => {
      service.updateFilter({ sentiments: ['POSITIVE'], departments: ['Backend'] });

      expect(service.filteredComments().length).toBe(0);
    });
  });

  describe('kpiSummary', () => {
    it('should calculate total comments correctly', () => {
      expect(service.kpiSummary().totalComments).toBe(4);
    });

    it('should calculate positive percent correctly', () => {
      expect(service.kpiSummary().positivePercent).toBe(25);
    });

    it('should calculate error rate correctly', () => {
      // 2 comments have errorCategory set
      expect(service.kpiSummary().errorRate).toBe(50);
    });

    it('should return 0 for all percentages when no comments', () => {
      dataService.loadFromApi([]);

      const kpi = service.kpiSummary();

      expect(kpi.totalComments).toBe(0);
      expect(kpi.positivePercent).toBe(0);
      expect(kpi.negativePercent).toBe(0);
      expect(kpi.errorRate).toBe(0);
    });
  });

  describe('trendData', () => {
    it('should group trend data by month by default', () => {
      const trend = service.trendData();

      expect(trend.length).toBeGreaterThan(0);
      trend.forEach(point => {
        expect(point.label).toBeTruthy();
        expect(typeof point.positive).toBe('number');
        expect(typeof point.negative).toBe('number');
      });
    });

    it('should switch trend grouping to week', () => {
      service.setTrendGrouping('week');

      const trend = service.trendData();

      expect(trend.length).toBeGreaterThan(0);
      expect(service.trendGrouping()).toBe('week');
    });
  });

  describe('departmentData', () => {
    it('should group by business unit by default', () => {
      const data = service.departmentData();

      expect(data.length).toBeGreaterThan(0);
      data.forEach(d => {
        expect(d.label).toBeTruthy();
        expect(typeof d.positive).toBe('number');
      });
    });

    it('should switch to department grouping', () => {
      service.setDepartmentGrouping('department');

      const data = service.departmentData();

      expect(service.departmentGrouping()).toBe('department');
      expect(data.length).toBeGreaterThan(0);
    });
  });

  describe('clearFilters', () => {
    it('should reset all filters to defaults', () => {
      service.updateFilter({
        sentiments: ['POSITIVE'],
        searchQuery: 'test',
        dateFrom: new Date(),
      });

      service.clearFilters();

      const filter = service.filter();
      expect(filter.sentiments).toEqual([]);
      expect(filter.searchQuery).toBe('');
      expect(filter.dateFrom).toBeNull();
      expect(service.filteredComments().length).toBe(4);
    });
  });

  describe('articleRows', () => {
    it('should group comments by article id', () => {
      const rows = service.articleRows();

      expect(rows.length).toBeGreaterThan(0);
      rows.forEach(row => {
        expect(row.articleId).toBeTruthy();
        expect(row.totalComments).toBeGreaterThan(0);
        expect(row.positivePercent).toBeGreaterThanOrEqual(0);
        expect(row.negativePercent).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('dashboardContext', () => {
    it('should provide structured context for bot consumption', () => {
      const ctx = service.dashboardContext();

      expect(ctx.totalComments).toBe(4);
      expect(ctx.sentimentBreakdown.POSITIVE).toBe(1);
      expect(ctx.sentimentBreakdown.NEGATIVE).toBe(1);
      expect(ctx.sentimentBreakdown.NEUTRAL).toBe(1);
      expect(ctx.sentimentBreakdown.MIXED).toBe(1);
      expect(typeof ctx.errorRate).toBe('number');
    });
  });
});
