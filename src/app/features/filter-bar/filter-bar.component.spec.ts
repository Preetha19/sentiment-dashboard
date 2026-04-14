import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { FilterBarComponent } from './filter-bar.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { SentimentFilterService } from '../../core/services/sentiment-filter.service';

expect.extend(toHaveNoViolations);

describe('FilterBarComponent', () => {
  it('should have no accessibility violations', async () => {
    const { container } = await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    const results = await axe(container);

    expect(results).toHaveNoViolations();
  });

  it('should render the "Filters" section heading', async () => {
    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    expect(screen.getByText('Filters')).toBeInTheDocument();
  });

  it('should render a search input field', async () => {
    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    expect(screen.getByRole('searchbox', { name: /Search by article name or username/i })).toBeInTheDocument();
  });

  it('should render "Clear All" button', async () => {
    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    expect(screen.getByRole('button', { name: /Clear all active filters/i })).toBeInTheDocument();
  });

  it('should call filterService.clearFilters when Clear All is clicked', async () => {
    const user = userEvent.setup();

    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    const filterService = TestBed.inject(SentimentFilterService);
    const spy = jest.spyOn(filterService, 'clearFilters');

    await user.click(screen.getByRole('button', { name: /Clear all active filters/i }));

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should update filter service when search query changes', async () => {
    const user = userEvent.setup();

    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    const filterService = TestBed.inject(SentimentFilterService);
    const updateSpy = jest.spyOn(filterService, 'updateFilter');
    const searchInput = screen.getByRole('searchbox', { name: /Search by article name or username/i });

    await user.type(searchInput, 'angular');

    expect(updateSpy).toHaveBeenCalledWith(expect.objectContaining({ searchQuery: expect.stringContaining('angular') }));
  });

  it('should render date picker labels', async () => {
    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    expect(screen.getByText('From date')).toBeInTheDocument();
    expect(screen.getByText('To date')).toBeInTheDocument();
  });

  it('should render Sentiment multi-select label', async () => {
    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    expect(screen.getByText('Sentiment')).toBeInTheDocument();
  });

  it('should render Business unit label', async () => {
    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    expect(screen.getByText('Business unit')).toBeInTheDocument();
  });

  it('should have the filter section as a landmark region', async () => {
    await render(FilterBarComponent, {
      imports: [NoopAnimationsModule],
    });

    const filterRegion = screen.getByRole('search', { name: /Dashboard filters/i });

    expect(filterRegion).toBeInTheDocument();
  });
});
