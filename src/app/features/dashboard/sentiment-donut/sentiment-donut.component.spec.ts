import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import { axe, toHaveNoViolations } from 'jest-axe';
import { SentimentDonutComponent } from './sentiment-donut.component';
import { BaseChartDirectiveStub } from '../../../../testing/base-chart.directive.stub';
import { BaseChartDirective } from 'ng2-charts';

expect.extend(toHaveNoViolations);

async function renderComponent() {
  return render(SentimentDonutComponent);
}

describe('SentimentDonutComponent', () => {
  beforeEach(() => {
    TestBed.overrideComponent(SentimentDonutComponent, {
      remove: { imports: [BaseChartDirective] },
      add: { imports: [BaseChartDirectiveStub] },
    });
  });

  it('should have no accessibility violations', async () => {
    const { container } = await render(SentimentDonutComponent);

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should render the chart title', async () => {
    await render(SentimentDonutComponent);

    expect(screen.getByText('Sentiment Distribution')).toBeInTheDocument();
  });

  it('should render the accessible legend list', async () => {
    await render(SentimentDonutComponent);

    const legend = screen.getByRole('list', { name: 'Sentiment legend' });

    expect(legend).toBeInTheDocument();
  });

  it('should show all four sentiment labels in legend', async () => {
    await render(SentimentDonutComponent);

    expect(screen.getByText(/POSITIVE/)).toBeInTheDocument();
    expect(screen.getByText(/NEGATIVE/)).toBeInTheDocument();
    expect(screen.getByText(/NEUTRAL/)).toBeInTheDocument();
    expect(screen.getByText(/MIXED/)).toBeInTheDocument();
  });

  it('should render a chart container with role=img and aria-label', async () => {
    await render(SentimentDonutComponent);

    const chartContainer = screen.getByRole('img');

    expect(chartContainer).toHaveAttribute('aria-label');
    expect(chartContainer.getAttribute('aria-label')).toContain('doughnut chart');
  });

  it('should have an accessible article landmark', async () => {
    await render(SentimentDonutComponent);

    expect(screen.getByRole('article', { name: /Sentiment Distribution/i })).toBeInTheDocument();
  });
});
