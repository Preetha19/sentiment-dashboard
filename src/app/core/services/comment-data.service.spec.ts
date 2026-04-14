import { TestBed } from '@angular/core/testing';
import { CommentDataService } from './comment-data.service';
import { Comment } from '../models/comment.model';

describe('CommentDataService', () => {
  let service: CommentDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CommentDataService);
  });

  it('should return at least 50 mock comments', () => {
    expect(service.allComments().length).toBeGreaterThanOrEqual(50);
  });

  it('should return comments with valid sentiment values', () => {
    const validSentiments = new Set(['POSITIVE', 'NEGATIVE', 'NEUTRAL', 'MIXED']);

    service.allComments().forEach(comment => {
      expect(validSentiments.has(comment.sentiment)).toBe(true);
    });
  });

  it('should return comments with required fields populated', () => {
    const first = service.allComments()[0];

    expect(first.commentId).toBeTruthy();
    expect(first.articleId).toBeTruthy();
    expect(first.articleName).toBeTruthy();
    expect(first.userDepartment).toBeTruthy();
  });

  it('should provide unique article types as a computed signal', () => {
    const types = service.uniqueArticleTypes();

    expect(types.length).toBeGreaterThan(0);
    expect(new Set(types).size).toBe(types.length);
  });

  it('should provide unique business units as a computed signal', () => {
    const units = service.uniqueBusinessUnits();

    expect(units.length).toBeGreaterThan(0);
    expect(new Set(units).size).toBe(units.length);
  });

  it('should allow replacing data via loadFromApi', () => {
    const newComments: Comment[] = [{
      commentId: 'test-001',
      articleId: 'art-001',
      commentText: 'Test comment',
      articlePostedDate: new Date('2024-01-01'),
      neutralScore: 0.1,
      positiveScore: 0.8,
      negativeScore: 0.1,
      sentiment: 'POSITIVE',
      commentDate: new Date('2024-06-01'),
      errorCategory: null,
      userName: 'testuser',
      userMailId: 'test@example.com',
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
    }];

    service.loadFromApi(newComments);

    expect(service.allComments()).toEqual(newComments);
  });

  it('should return comments sorted by uniqueArticleTypes alphabetically', () => {
    const types = service.uniqueArticleTypes();
    const sorted = [...types].sort();

    expect(types).toEqual(sorted);
  });

  it.each([
    ['commentId'],
    ['articleId'],
    ['sentiment'],
    ['userDepartment'],
    ['userBusinessUnit'],
  ] as const)('should have truthy %s on every comment', (field) => {
    service.allComments().forEach(c => {
      expect(c[field]).toBeTruthy();
    });
  });
});
