import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  ViewChild,
  ElementRef,
  AfterViewChecked,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { SentimentBotService } from '../../core/services/sentiment-bot.service';
import { SentimentFilterService } from '../../core/services/sentiment-filter.service';
import { ChatMessage } from '../../core/models/comment.model';

const MAX_HISTORY_MESSAGES = 10;

function generateMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
  ],
  template: `
    <div
      class="flex flex-col h-full bg-white"
      role="region"
      aria-label="Sentiment analysis chatbot"
    >
      <!-- Header -->
      <div class="flex items-center justify-between px-4 py-3 bg-blue-900 text-white rounded-t-xl">
        <div class="flex items-center gap-2">
          <mat-icon aria-hidden="true">smart_toy</mat-icon>
          <div>
            <p class="text-sm font-semibold leading-tight">Sentiment Assistant</p>
            <p class="text-xs text-blue-200">Powered by Claude AI</p>
          </div>
        </div>
        <button
          mat-icon-button
          (click)="closed.emit()"
          aria-label="Close chatbot panel"
          class="text-white"
        >
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <!-- Disclaimer -->
      <div class="px-3 py-2 bg-amber-50 border-b border-amber-100 text-xs text-amber-700 flex items-start gap-1.5" role="note">
        <mat-icon class="text-sm mt-0.5 text-amber-500" aria-hidden="true">info</mat-icon>
        <span>This bot only answers questions about the sentiment analysis data displayed in the dashboard.</span>
      </div>

      <!-- Messages -->
      <div
        #messagesContainer
        class="flex-1 overflow-y-auto p-4 space-y-3"
        role="log"
        aria-label="Conversation history"
        aria-live="polite"
        aria-atomic="false"
        aria-relevant="additions"
      >
        @if (messages().length === 0) {
          <div class="text-center py-8">
            <mat-icon class="text-4xl text-gray-300 mb-2" aria-hidden="true">forum</mat-icon>
            <p class="text-sm text-gray-400">Ask me about the sentiment data!</p>
            <ul class="mt-3 space-y-1.5">
              @for (suggestion of suggestions; track suggestion) {
                <li>
                  <button
                    class="text-xs text-amber-600 hover:text-amber-800 hover:underline bg-amber-50 px-3 py-1.5 rounded-full transition-colors"
                    (click)="sendSuggestion(suggestion)"
                    [attr.aria-label]="'Ask: ' + suggestion"
                  >
                    {{ suggestion }}
                  </button>
                </li>
              }
            </ul>
          </div>
        }

        @for (msg of messages(); track msg.id) {
          <div
            class="flex"
            [class.justify-end]="msg.role === 'user'"
            [class.justify-start]="msg.role === 'assistant'"
          >
            <div
              class="max-w-[85%] rounded-2xl px-3 py-2 text-sm"
              [class.bg-blue-800]="msg.role === 'user'"
              [class.text-white]="msg.role === 'user'"
              [class.rounded-br-sm]="msg.role === 'user'"
              [class.bg-gray-100]="msg.role === 'assistant'"
              [class.text-gray-800]="msg.role === 'assistant'"
              [class.rounded-bl-sm]="msg.role === 'assistant'"
              [attr.aria-label]="(msg.role === 'user' ? 'You said: ' : 'Assistant: ') + msg.content"
            >
              <p class="whitespace-pre-wrap leading-relaxed">{{ msg.content }}</p>
              <time
                class="text-xs opacity-60 mt-1 block"
                [dateTime]="msg.timestamp.toISOString()"
              >
                {{ formatTime(msg.timestamp) }}
              </time>
            </div>
          </div>
        }

        @if (isTyping()) {
          <div class="flex justify-start" aria-label="Assistant is typing" role="status">
            <div class="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
              <span class="typing-dot w-2 h-2 bg-gray-400 rounded-full" aria-hidden="true"></span>
              <span class="typing-dot w-2 h-2 bg-gray-400 rounded-full" aria-hidden="true"></span>
              <span class="typing-dot w-2 h-2 bg-gray-400 rounded-full" aria-hidden="true"></span>
            </div>
          </div>
        }
      </div>

      <!-- Input -->
      <div class="px-3 pb-3 pt-2 border-t border-gray-100">
        <form
          class="flex items-end gap-2"
          (ngSubmit)="sendMessage()"
          aria-label="Send message form"
        >
          <mat-form-field appearance="outline" class="flex-1" subscriptSizing="dynamic">
            <textarea
              matInput
              [ngModel]="inputText()"
              (ngModelChange)="inputText.set($event)"
              name="message"
              placeholder="Ask about sentiment data..."
              rows="1"
              cdkTextareaAutosize
              [cdkAutosizeMinRows]="1"
              [cdkAutosizeMaxRows]="4"
              (keydown.enter)="onEnterKey($event)"
              [disabled]="isTyping()"
              aria-label="Type your message about sentiment data"
              aria-required="true"
            ></textarea>
          </mat-form-field>
          <button
            mat-fab
            color="primary"
            type="submit"
            [disabled]="!inputText().trim() || isTyping()"
            aria-label="Send message"
            class="mb-5"
          >
            <mat-icon>send</mat-icon>
          </button>
        </form>
      </div>
    </div>
  `,
})
export class ChatbotComponent implements AfterViewChecked {
  private readonly botService = inject(SentimentBotService);
  private readonly filterService = inject(SentimentFilterService);

  @ViewChild('messagesContainer') private messagesContainer!: ElementRef<HTMLDivElement>;

  readonly closed = output<void>();

  readonly messages = signal<ChatMessage[]>([]);
  readonly inputText = signal('');
  readonly isTyping = signal(false);
  private shouldScrollToBottom = false;

  readonly suggestions = [
    'Which department has the most negative comments?',
    'What is the error rate for this data?',
    'Which article type has the best sentiment?',
    'How many contractor comments are positive?',
  ];

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  sendSuggestion(suggestion: string): void {
    this.inputText.set(suggestion);
    this.sendMessage();
  }

  onEnterKey(event: Event): void {
    const keyEvent = event as KeyboardEvent;
    if (!keyEvent.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  sendMessage(): void {
    const text = this.inputText().trim();
    if (!text || this.isTyping()) return;

    const userMessage: ChatMessage = {
      id: generateMessageId(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    this.messages.update(msgs => [...msgs, userMessage]);
    this.inputText.set('');
    this.isTyping.set(true);
    this.shouldScrollToBottom = true;

    const history = this.buildHistory();
    const context = this.filterService.dashboardContext();

    this.botService.sendMessage({ userMessage: text, context, conversationHistory: history })
      .subscribe({
        next: response => this.handleResponse(response.content),
        error: () => this.handleResponse('Sorry, I encountered an error. Please try again.'),
      });
  }

  private handleResponse(content: string): void {
    const assistantMessage: ChatMessage = {
      id: generateMessageId(),
      role: 'assistant',
      content,
      timestamp: new Date(),
    };
    this.messages.update(msgs => [...msgs, assistantMessage]);
    this.isTyping.set(false);
    this.shouldScrollToBottom = true;
  }

  private buildHistory(): Array<{ role: 'user' | 'assistant'; content: string }> {
    return this.messages()
      .slice(-MAX_HISTORY_MESSAGES)
      .map(m => ({ role: m.role, content: m.content }));
  }

  private scrollToBottom(): void {
    try {
      const el = this.messagesContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch {
      // Ignore scroll errors in test environment
    }
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }
}
