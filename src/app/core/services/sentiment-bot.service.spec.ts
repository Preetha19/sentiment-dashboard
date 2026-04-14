import { TestBed } from '@angular/core/testing';
import { SentimentBotService, BotRequest } from './sentiment-bot.service';
import { DashboardContext } from '../models/comment.model';

const MOCK_CONTEXT: DashboardContext = {
  totalComments: 100,
  sentimentBreakdown: { POSITIVE: 45, NEGATIVE: 25, NEUTRAL: 20, MIXED: 10 },
  topNegativeDepartments: [{ name: 'Backend', count: 10 }, { name: 'DevOps', count: 8 }],
  topPositiveDepartments: [{ name: 'Frontend', count: 20 }],
  articleTypeBreakdown: {
    Blog: { POSITIVE: 20, NEGATIVE: 10, NEUTRAL: 8, MIXED: 4 },
  },
  recentTrend: [{ label: 'Jan 24', positive: 15, negative: 8, neutral: 5, mixed: 2 }],
  errorRate: 8.5,
  contractorStats: { POSITIVE: 5, NEGATIVE: 3, NEUTRAL: 2, MIXED: 1 },
};

describe('SentimentBotService', () => {
  let service: SentimentBotService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SentimentBotService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return an Observable when sendMessage is called', () => {
    const request: BotRequest = {
      userMessage: 'Which department has the most negative comments?',
      context: MOCK_CONTEXT,
      conversationHistory: [],
    };

    // When API key is not set, should return a graceful response
    const result$ = service.sendMessage(request);

    expect(result$).toBeTruthy();
    expect(typeof result$.subscribe).toBe('function');
  });

  it('should emit bot unavailable message when API key is not configured', (done) => {
    const request: BotRequest = {
      userMessage: 'Test question',
      context: MOCK_CONTEXT,
      conversationHistory: [],
    };

    service.sendMessage(request).subscribe(response => {
      expect(response.content).toContain('unavailable');
      done();
    });
  });

  it('should handle conversation history in request', () => {
    const request: BotRequest = {
      userMessage: 'Follow-up question',
      context: MOCK_CONTEXT,
      conversationHistory: [
        { role: 'user', content: 'Previous question' },
        { role: 'assistant', content: 'Previous answer' },
      ],
    };

    const result$ = service.sendMessage(request);

    expect(result$).toBeTruthy();
  });

  it.each([
    ['Which department has the most negative comments?'],
    ['What is the sentiment trend for Blog articles?'],
    ['How many contractor comments were positive?'],
    ['What is the current error rate?'],
  ])('should accept valid dashboard question: %s', (question) => {
    const request: BotRequest = {
      userMessage: question,
      context: MOCK_CONTEXT,
      conversationHistory: [],
    };

    const result$ = service.sendMessage(request);

    expect(result$).toBeTruthy();
  });
});
