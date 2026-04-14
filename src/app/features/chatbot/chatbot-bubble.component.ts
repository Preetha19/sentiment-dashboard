import {
  Component,
  ChangeDetectionStrategy,
  signal,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ChatbotComponent } from './chatbot.component';
import { animate, style, transition, trigger } from '@angular/animations';

const PANEL_ANIMATION = trigger('panelAnimation', [
  transition(':enter', [
    style({ opacity: 0, transform: 'scale(0.9) translateY(16px)' }),
    animate('200ms ease-out', style({ opacity: 1, transform: 'scale(1) translateY(0)' })),
  ]),
  transition(':leave', [
    animate('150ms ease-in', style({ opacity: 0, transform: 'scale(0.9) translateY(16px)' })),
  ]),
]);

@Component({
  selector: 'app-chatbot-bubble',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, MatButtonModule, ChatbotComponent],
  animations: [PANEL_ANIMATION],
  template: `
    <!-- Chat Panel -->
    @if (isOpen()) {
      <div
        @panelAnimation
        class="fixed bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 h-[500px] rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label="Sentiment analysis chatbot panel"
        cdkTrapFocus
      >
        <app-chatbot (closed)="close()" />
      </div>
    }

    <!-- Floating bubble button -->
    <div class="fixed bottom-4 right-4 sm:right-6 z-50">
      <button
        class="w-14 h-14 rounded-full bg-blue-900 text-white shadow-lg hover:bg-blue-800 transition-all duration-200 flex items-center justify-center focus-visible:ring-4 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
        (click)="toggle()"
        [attr.aria-label]="isOpen() ? 'Close chatbot bubble' : 'Open sentiment analysis chatbot'"
        [attr.aria-expanded]="isOpen()"
        aria-controls="chatbot-panel"
      >
        @if (isOpen()) {
          <mat-icon class="text-2xl">close</mat-icon>
        } @else {
          <mat-icon class="text-2xl">smart_toy</mat-icon>
        }
      </button>

      @if (!isOpen()) {
        <span
          class="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-400 border-2 border-white rounded-full"
          aria-label="Bot online"
          role="status"
        ></span>
      }
    </div>
  `,
})
export class ChatbotBubbleComponent {
  readonly isOpen = signal(false);

  toggle(): void {
    this.isOpen.update(v => !v);
  }

  close(): void {
    this.isOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isOpen()) {
      this.close();
    }
  }
}
