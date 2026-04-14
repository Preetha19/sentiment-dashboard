import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { SentimentTrendComponent } from './sentiment-trend.component';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';
import { BaseChartDirectiveStub } from '../../../../testing/base-chart.directive.stub';
import { BaseChartDirective } from 'ng2-charts';

expect.extend(toHaveNoViolations);

async function renderComponent() {
  return render(SentimentTrendComponent, {
    imports: [MatButtonToggleModule, NoopAnimationsModule],
  });
}

describe('SentimentTrendComponent', () => {
  beforeEach(() => {
    TestBed.overrideComponent(SentimentTrendComponent, {
      remove: { imports: [BaseChartDirective] },
      add: { imports: [BaseChartDirectiveStub] },
    });
  });

  it('should have no accessibility violations', async () => {
    const { container } = await renderComponent();

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should render the chart title', async () => {
    await renderComponent();

    expect(screen.getByText('Sentiment Trend')).toBeInTheDocument();
  });

  it('should render week and month toggle buttons', async () => {
    await renderComponent();

    expect(screen.getByRole('button', { name: /week/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /month/i })).toBeInTheDocument();
  });

  it('should have an accessible aria-label on the toggle group', async () => {
    await renderComponent();

    const toggleGroup = screen.getByRole('group', { name: /Select trend time grouping/i });

    expect(toggleGroup).toBeInTheDocument();
  });

  it('should call setTrendGrouping when week button is clicked', async () => {
    const user = userEvent.setup();
    await renderComponent();

    const filterService = TestBed.inject(SentimentFilterService);
    const spy = jest.spyOn(filterService, 'setTrendGrouping');

    await user.click(screen.getByRole('button', { name: /week/i }));

    expect(spy).toHaveBeenCalledWith('week');
  });

  it('should render chart container with role=img and aria-label containing "line chart"', async () => {
    await renderComponent();

    const chart = screen.getByRole('img');

    expect(chart).toHaveAttribute('aria-label');
    expect(chart.getAttribute('aria-label')).toContain('line chart');
  });

  it('should have an article landmark with a labelled heading', async () => {
    await renderComponent();

    expect(screen.getByRole('article', { name: /Sentiment Trend/i })).toBeInTheDocument();
  });
});
