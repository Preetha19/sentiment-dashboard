import { render, screen } from '@testing-library/angular';
import { axe, toHaveNoViolations } from 'jest-axe';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';
import { SentimentBotService } from './core/services/sentiment-bot.service';
import { of } from 'rxjs';

expect.extend(toHaveNoViolations);

describe('AppComponent', () => {
  const mockBotService = {
    sendMessage: jest.fn(() => of({ content: 'Mock', isOffTopic: false })),
  };

  async function renderApp() {
    return render(AppComponent, {
      imports: [NoopAnimationsModule, RouterTestingModule],
      providers: [{ provide: SentimentBotService, useValue: mockBotService }],
    });
  }

  it('should have no accessibility violations', async () => {
    const { container } = await renderApp();

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should render the application header', async () => {
    await renderApp();

    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('should render the main navigation landmark', async () => {
    await renderApp();

    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('should render the skip navigation link', async () => {
    await renderApp();

    const skipLink = screen.getByText('Skip to main content');

    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#main-content');
  });

  it('should display the dashboard title in header', async () => {
    await renderApp();

    expect(screen.getByText('Sentiment Analysis Dashboard')).toBeInTheDocument();
  });

  it('should show "Powered by Claude AI" in header', async () => {
    await renderApp();

    expect(screen.getByText('Powered by Claude AI')).toBeInTheDocument();
  });

  it('should render the chatbot bubble', async () => {
    await renderApp();

    expect(screen.getByRole('button', { name: /Open sentiment analysis chatbot/i })).toBeInTheDocument();
  });
});
