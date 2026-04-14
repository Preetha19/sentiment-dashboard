import { TestBed } from '@angular/core/testing';
import { render, screen, waitFor } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { ChatbotComponent } from './chatbot.component';
import { SentimentBotService } from '../../core/services/sentiment-bot.service';

expect.extend(toHaveNoViolations);

describe('ChatbotComponent', () => {
  const mockBotService = {
    sendMessage: jest.fn(() =>
      of({ content: 'The Frontend department has 10 negative comments.', isOffTopic: false })
    ),
  };

  beforeEach(() => {
    mockBotService.sendMessage.mockClear();
  });

  async function renderChatbot() {
    return render(ChatbotComponent, {
      imports: [NoopAnimationsModule],
      providers: [{ provide: SentimentBotService, useValue: mockBotService }],
    });
  }

  it('should have no accessibility violations', async () => {
    const { container } = await renderChatbot();

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should render the chatbot header', async () => {
    await renderChatbot();

    expect(screen.getByText('Sentiment Assistant')).toBeInTheDocument();
  });

  it('should render the disclaimer notice', async () => {
    await renderChatbot();

    expect(screen.getByRole('note')).toBeInTheDocument();
    expect(screen.getByText(/This bot only answers questions about the sentiment analysis data/i)).toBeInTheDocument();
  });

  it('should render the message input', async () => {
    await renderChatbot();

    expect(screen.getByRole('textbox', { name: /Type your message/i })).toBeInTheDocument();
  });

  it('should render the send button', async () => {
    await renderChatbot();

    expect(screen.getByRole('button', { name: /Send message/i })).toBeInTheDocument();
  });

  it('should render suggestion buttons when no messages exist', async () => {
    await renderChatbot();

    expect(screen.getByRole('button', { name: /Which department has the most negative/i })).toBeInTheDocument();
  });

  it('should render the close button', async () => {
    await renderChatbot();

    expect(screen.getByRole('button', { name: /Close chatbot panel/i })).toBeInTheDocument();
  });

  it('should disable send button when input is empty', async () => {
    await renderChatbot();

    const sendButton = screen.getByRole('button', { name: /Send message/i });

    expect(sendButton).toBeDisabled();
  });

  it('should enable send button when user types a message', async () => {
    const user = userEvent.setup();
    await renderChatbot();

    await user.type(screen.getByRole('textbox', { name: /Type your message/i }), 'Hello');

    expect(screen.getByRole('button', { name: /Send message/i })).not.toBeDisabled();
  });

  it('should display user message in the log after sending', async () => {
    const user = userEvent.setup();
    await renderChatbot();

    const input = screen.getByRole('textbox', { name: /Type your message/i });
    await user.type(input, 'Which department has the most negative comments?');
    await user.click(screen.getByRole('button', { name: /Send message/i }));

    expect(screen.getByRole('log')).toHaveTextContent('Which department has the most negative comments?');
  });

  it('should display bot response after sending message', async () => {
    const user = userEvent.setup();
    await renderChatbot();

    const input = screen.getByRole('textbox', { name: /Type your message/i });
    await user.type(input, 'What is the error rate?');
    await user.click(screen.getByRole('button', { name: /Send message/i }));

    await waitFor(() => {
      expect(screen.getByRole('log')).toHaveTextContent('Frontend department has 10 negative comments');
    });
  });

  it('should clear input after sending message', async () => {
    const user = userEvent.setup();
    await renderChatbot();

    const input = screen.getByRole('textbox', { name: /Type your message/i });
    await user.type(input, 'Test message');
    await user.click(screen.getByRole('button', { name: /Send message/i }));

    expect(input).toHaveValue('');
  });

  it('should send message when suggestion button is clicked', async () => {
    const user = userEvent.setup();
    await renderChatbot();

    await user.click(screen.getByRole('button', { name: /Ask: What is the error rate/i }));

    expect(mockBotService.sendMessage).toHaveBeenCalledTimes(1);
  });

  it('should render conversation log with aria-live=polite', async () => {
    await renderChatbot();

    const log = screen.getByRole('log');

    expect(log).toHaveAttribute('aria-live', 'polite');
  });
});
