import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ChatbotBubbleComponent } from './chatbot-bubble.component';
import { SentimentBotService } from '../../core/services/sentiment-bot.service';
import { of } from 'rxjs';

expect.extend(toHaveNoViolations);

const mockBotService = {
  sendMessage: jest.fn(() => of({ content: 'Mock response', isOffTopic: false })),
};

async function renderBubble() {
  return render(ChatbotBubbleComponent, {
    imports: [NoopAnimationsModule],
    providers: [{ provide: SentimentBotService, useValue: mockBotService }],
  });
}

describe('ChatbotBubbleComponent', () => {
  beforeEach(() => mockBotService.sendMessage.mockClear());

  it('should have no accessibility violations in collapsed state', async () => {
    const { container } = await renderBubble();

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should render the floating bubble button when closed', async () => {
    await renderBubble();

    expect(screen.getByRole('button', { name: /Open sentiment analysis chatbot/i })).toBeInTheDocument();
  });

  it('should show "Bot online" status indicator when closed', async () => {
    await renderBubble();

    expect(screen.getByRole('status', { name: /Bot online/i })).toBeInTheDocument();
  });

  it('should open chat dialog when bubble is clicked', async () => {
    const user = userEvent.setup();
    await renderBubble();

    await user.click(screen.getByRole('button', { name: /Open sentiment analysis chatbot/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should show "Close chatbot bubble" button when panel is open', async () => {
    const user = userEvent.setup();
    await renderBubble();

    await user.click(screen.getByRole('button', { name: /Open sentiment analysis chatbot/i }));

    expect(screen.getByRole('button', { name: /Close chatbot bubble/i })).toBeInTheDocument();
  });

  it('should close panel when inner close button is clicked', async () => {
    const user = userEvent.setup();
    await renderBubble();

    await user.click(screen.getByRole('button', { name: /Open sentiment analysis chatbot/i }));
    await user.click(screen.getByRole('button', { name: /Close chatbot panel/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close panel on Escape key press', async () => {
    const user = userEvent.setup();
    await renderBubble();

    await user.click(screen.getByRole('button', { name: /Open sentiment analysis chatbot/i }));
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should have aria-expanded=false on bubble button when closed', async () => {
    await renderBubble();

    const button = screen.getByRole('button', { name: /Open sentiment analysis chatbot/i });

    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('should have aria-expanded=true on bubble button when open', async () => {
    const user = userEvent.setup();
    await renderBubble();

    await user.click(screen.getByRole('button', { name: /Open sentiment analysis chatbot/i }));

    const closeBtn = screen.getByRole('button', { name: /Close chatbot bubble/i });
    expect(closeBtn).toHaveAttribute('aria-expanded', 'true');
  });
});
