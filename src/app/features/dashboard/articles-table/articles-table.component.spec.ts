import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import { axe, toHaveNoViolations } from 'jest-axe';
import { ArticlesTableComponent } from './articles-table.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CommentDataService } from '../../../core/services/comment-data.service';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';
import { Comment } from '../../../core/models/comment.model';

expect.extend(toHaveNoViolations);

function makeArticleComment(
  articleId: string,
  articleName: string,
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' | 'MIXED',
  articleType = 'Blog'
): Comment {
  return {
    commentId: `${articleId}-${Math.random()}`,
    articleId,
    commentText: 'Test',
    articlePostedDate: new Date(),
    neutralScore: 0.3,
    positiveScore: 0.5,
    negativeScore: 0.2,
    sentiment,
    commentDate: new Date(),
    errorCategory: null,
    userName: 'user',
    userMailId: 'user@test.com',
    articleName,
    articleType,
    articleUrl: 'https://example.com',
    errorInfo: null,
    userBusinessUnit: 'Engineering',
    userManagerLevelCode: 'L3',
    userJobGroup: 'IC',
    userEmployeeFunction: 'Technology',
    userIsContractor: false,
    userCompany: 'TestCo',
    userDepartment: 'Frontend',
  };
}

const TEST_COMMENTS: Comment[] = [
  makeArticleComment('art-001', 'Angular Guide', 'POSITIVE'),
  makeArticleComment('art-001', 'Angular Guide', 'POSITIVE'),
  makeArticleComment('art-001', 'Angular Guide', 'NEGATIVE'),
  makeArticleComment('art-002', 'Cloud Migration', 'NEGATIVE', 'News'),
  makeArticleComment('art-002', 'Cloud Migration', 'NEGATIVE', 'News'),
  makeArticleComment('art-003', 'Security Best Practices', 'NEUTRAL', 'Research'),
];

async function setup() {
  const result = await render(ArticlesTableComponent, {
    imports: [NoopAnimationsModule],
  });
  TestBed.inject(CommentDataService).loadFromApi(TEST_COMMENTS);
  TestBed.inject(SentimentFilterService).clearFilters();
  return result;
}

describe('ArticlesTableComponent', () => {
  it('should have no accessibility violations', async () => {
    const { container } = await setup();

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should render the articles table heading', async () => {
    await setup();

    expect(screen.getByText('Top Articles')).toBeInTheDocument();
  });

  it('should render table column headers', async () => {
    await setup();

    expect(screen.getByText('Article')).toBeInTheDocument();
    expect(screen.getByText('Type')).toBeInTheDocument();
    expect(screen.getByText('Comments')).toBeInTheDocument();
    expect(screen.getByText('Positive %')).toBeInTheDocument();
    expect(screen.getByText('Negative %')).toBeInTheDocument();
    expect(screen.getByText('Dominant')).toBeInTheDocument();
  });

  it('should display article names in rows', async () => {
    await setup();

    expect(await screen.findByText('Angular Guide')).toBeInTheDocument();
    expect(await screen.findByText('Cloud Migration')).toBeInTheDocument();
  });

  it('should display article count summary', async () => {
    await setup();

    expect(await screen.findByText('3 articles')).toBeInTheDocument();
  });

  it('should render the paginator', async () => {
    await setup();

    // mat-paginator renders as a group; verify at least page-size select is present
    const paginator = document.querySelector('mat-paginator');

    expect(paginator).toBeInTheDocument();
  });

  it('should have a table with accessible label', async () => {
    await setup();

    const table = screen.getByRole('grid', { name: /Articles sentiment summary table/i });

    expect(table).toBeInTheDocument();
  });

  it('should show empty state when no articles match filters', async () => {
    await setup();
    const filterService = TestBed.inject(SentimentFilterService);

    filterService.updateFilter({ sentiments: ['MIXED'] });

    expect(await screen.findByText(/No articles match the current filters/i)).toBeInTheDocument();
  });
});
