import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { DepartmentChartComponent } from './department-chart.component';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';
import { BaseChartDirectiveStub } from '../../../../testing/base-chart.directive.stub';
import { BaseChartDirective } from 'ng2-charts';

expect.extend(toHaveNoViolations);

async function renderComponent() {
  return render(DepartmentChartComponent, {
    imports: [MatButtonToggleModule, NoopAnimationsModule],
  });
}

describe('DepartmentChartComponent', () => {
  beforeEach(() => {
    TestBed.overrideComponent(DepartmentChartComponent, {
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

    expect(screen.getByText('Sentiment by Group')).toBeInTheDocument();
  });

  it('should render Business Unit and Department toggle buttons', async () => {
    await renderComponent();

    expect(screen.getByRole('button', { name: /business unit/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /department/i })).toBeInTheDocument();
  });

  it('should call setDepartmentGrouping with "department" when Department is clicked', async () => {
    const user = userEvent.setup();
    await renderComponent();

    const filterService = TestBed.inject(SentimentFilterService);
    const spy = jest.spyOn(filterService, 'setDepartmentGrouping');

    await user.click(screen.getByRole('button', { name: /department/i }));

    expect(spy).toHaveBeenCalledWith('department');
  });

  it('should render chart container with role=img and aria-label containing "bar chart"', async () => {
    await renderComponent();

    const chart = screen.getByRole('img');

    expect(chart).toHaveAttribute('aria-label');
    expect(chart.getAttribute('aria-label')).toContain('bar chart');
  });

  it('should have an article landmark with a labelled heading', async () => {
    await renderComponent();

    expect(screen.getByRole('article', { name: /Sentiment by Group/i })).toBeInTheDocument();
  });
});
