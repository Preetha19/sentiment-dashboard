import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatbotBubbleComponent } from './features/chatbot/chatbot-bubble.component';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, ChatbotBubbleComponent],
  template: `
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <header class="bg-blue-900 text-white shadow-sm" role="banner">
      <div class="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2">
        <span class="material-icons text-xl" aria-hidden="true">insights</span>
        <span class="font-semibold text-sm tracking-wide">SentimentIQ</span>
      </div>
    </header>

    <main id="main-content" role="main" tabindex="-1">
      <router-outlet />
    </main>

    <app-chatbot-bubble />
  `,
})
export class AppComponent {}
