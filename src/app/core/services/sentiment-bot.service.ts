import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { DashboardContext } from '../models/comment.model';
import { environment } from '../../../environments/environment';

export interface BotRequest {
  readonly userMessage: string;
  readonly context: DashboardContext;
  readonly conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface BotResponse {
  readonly content: string;
  readonly isOffTopic: boolean;
}

interface OpenAiMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenAiResponse {
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
  }>;
}

const SYSTEM_PROMPT = `You are a Sentiment Analysis Dashboard assistant. Your ONLY purpose is to answer questions about the sentiment data currently displayed in the dashboard. You must REFUSE any question that is not directly related to the sentiment analysis data.

## Schema Reference
The data contains comments on articles with these fields:
- commentId, articleId: unique identifiers
- commentText: the actual comment content
- articlePostedDate, commentDate: timestamps
- neutralScore, positiveScore, negativeScore: decimal scores 0-1
- sentiment: POSITIVE | NEGATIVE | NEUTRAL | MIXED
- errorCategory: parsing/validation errors (null if no error)
- userName, userMailId: commenter identity
- articleName, articleType: article metadata (types: Blog, News, Research, Opinion, Tutorial)
- userBusinessUnit: Engineering | Marketing | Sales | HR | Finance | Product | Legal
- userManagerLevelCode: L1-L5
- userJobGroup: IC | MANAGER | DIRECTOR | VP
- userEmployeeFunction: Technology | Business | Operations | Support
- userIsContractor: boolean
- userCompany, userDepartment: org structure
- userDepartment: Frontend | Backend | DevOps | QA | Design | Data Science | Security

## Capabilities
You can answer questions like:
- Which department has the most negative comments?
- What is the sentiment trend for article type 'Blog'?
- How many contractor comments were positive last month?
- What is the error rate for the current filter?
- Which business unit has the best sentiment?

## Rules
1. Only answer questions about the sentiment data in the dashboard
2. If a question is off-topic, respond: "I can only answer questions about the sentiment analysis data displayed in the dashboard. Please ask about comments, sentiments, departments, articles, or related metrics."
3. Use the provided context data for accurate answers
4. Be concise and data-driven in responses
5. Never make up data — only reference what is in the context`;

function buildContextMessage(context: DashboardContext): string {
  return [
    `## Current Dashboard Data Context`,
    `Total comments: ${context.totalComments}`,
    `Sentiment breakdown: ${JSON.stringify(context.sentimentBreakdown)}`,
    `Error rate: ${context.errorRate}%`,
    `Top negative departments: ${context.topNegativeDepartments.map(d => `${d.name}(${d.count})`).join(', ')}`,
    `Contractor sentiment stats: ${JSON.stringify(context.contractorStats)}`,
    `Article type breakdown: ${JSON.stringify(context.articleTypeBreakdown)}`,
  ].join('\n');
}

@Injectable({ providedIn: 'root' })
export class SentimentBotService {
  private readonly endpoint = environment.chatApiEndpoint;
  private readonly apiKey = environment.chatApiKey;
  private readonly model = environment.chatModel;

  sendMessage(request: BotRequest): Observable<BotResponse> {
    return from(this.callChatApi(request));
  }

  private async callChatApi(request: BotRequest): Promise<BotResponse> {
    const messages = this.buildMessages(request);

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      throw new Error(`Chat API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as OpenAiResponse;
    const content = data.choices[0]?.message?.content ?? 'No response received.';
    const isOffTopic = content.includes('I can only answer questions about the sentiment analysis data');

    return { content, isOffTopic };
  }

  private buildMessages(request: BotRequest): OpenAiMessage[] {
    const contextMessage = buildContextMessage(request.context);
    const history = request.conversationHistory.slice(-8);

    return [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history,
      {
        role: 'user',
        content: `${contextMessage}\n\n## User Question\n${request.userMessage}`,
      },
    ];
  }
}
