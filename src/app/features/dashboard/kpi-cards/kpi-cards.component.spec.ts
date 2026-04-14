import { render, screen } from '@testing-library/angular';
import { axe, toHaveNoViolations } from 'jest-axe';
import { KpiCardsComponent } from './kpi-cards.component';
import { CommentDataService } from '../../../core/services/comment-data.service';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';
import { Comment } from '../../../core/models/comment.model';
import { TestBed } from '@angular/core/testing';

expect.extend(toHaveNoViolations);

function makeComment(sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' | 'MIXED', hasError = false): Comment {
  return {
    commentId: `c-${Math.random()}`,
    articleId: 'a-001',
    commentText: 'Test',
    articlePostedDate: new Date(),
    neutralScore: 0.3,
    positiveScore: 0.5,
    negativeScore: 0.2,
    sentiment,
    commentDate: new Date(),
    errorCategory: hasError ? 'API_ERROR' : null,
    userName: 'user',
    userMailId: 'user@test.com',
    articleName: 'Test Article',
    articleType: 'Blog',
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
  ...Array.from({ length: 4 }, () => makeComment('POSITIVE')),
  ...Array.from({ length: 3 }, () => makeComment('NEGATIVE')),
  ...Array.from({ length: 2 }, () => makeComment('NEUTRAL')),
  makeComment('MIXED'),
  makeComment('POSITIVE', true),
];

async function setup() {
  const result = await render(KpiCardsComponent);
  const dataService = TestBed.inject(CommentDataService);
  const filterService = TestBed.inject(SentimentFilterService);
  dataService.loadFromApi(TEST_COMMENTS);
  filterService.clearFilters();
  return { ...result, dataService, filterService };
}

describe('KpiCardsComponent', () => {
  it('should have no accessibility violations', async () => {
    const { container } = await setup();

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should render six KPI cards', async () => {
    await setup();

    const cards = screen.getAllByRole('article');

    expect(cards.length).toBe(6);
  });

  it('should display "Total Comments" label', async () => {
    await setup();

    expect(screen.getByText('Total Comments')).toBeInTheDocument();
  });

  it('should display "Error Rate" label', async () => {
    await setup();

    expect(screen.getByText('Error Rate')).toBeInTheDocument();
  });

  it('should have aria labels on each KPI card', async () => {
    await setup();

    const totalCard = screen.getByRole('article', { name: /Total comments/i });

    expect(totalCard).toBeInTheDocument();
  });

  it('should display all sentiment labels', async () => {
    await setup();

    expect(screen.getByText('Positive')).toBeInTheDocument();
    expect(screen.getByText('Negative')).toBeInTheDocument();
    expect(screen.getByText('Neutral')).toBeInTheDocument();
    expect(screen.getByText('Mixed')).toBeInTheDocument();
  });

  it('should display correct total comment count after data load', async () => {
    const { container, filterService } = await setup();

    // After loading TEST_COMMENTS (11), filter is cleared - signal update propagates
    // findByText waits for the reactive update
    expect(await screen.findByText('11')).toBeInTheDocument();
  });

  it('should update values reactively when filter changes', async () => {
    const { filterService } = await setup();

    // Wait for initial load
    await screen.findByText('11');

    filterService.updateFilter({ sentiments: ['POSITIVE'] });

    // 5 POSITIVE comments (4 normal + 1 with error)
    expect(await screen.findByText('5')).toBeInTheDocument();
  });
});
