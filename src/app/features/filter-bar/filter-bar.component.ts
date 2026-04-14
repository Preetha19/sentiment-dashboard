import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { SentimentFilterService } from '../../core/services/sentiment-filter.service';
import { CommentDataService } from '../../core/services/comment-data.service';
import { SentimentLabel } from '../../core/models/comment.model';

const SENTIMENT_OPTIONS: SentimentLabel[] = ['POSITIVE', 'NEGATIVE', 'NEUTRAL', 'MIXED'];

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
  ],
  template: `
    <section
      class="bg-white border border-gray-200 rounded-xl p-4 shadow-card"
      aria-label="Dashboard filters"
      role="search"
    >
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-sm font-semibold text-gray-700 flex items-center gap-1">
          <mat-icon aria-hidden="true" class="text-amber-500 text-lg">filter_list</mat-icon>
          Filters
        </h2>
        <button
          mat-stroked-button
          color="warn"
          class="text-xs"
          (click)="clearFilters()"
          aria-label="Clear all active filters"
        >
          Clear All
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">

        <!-- Search -->
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Search article or user</mat-label>
          <input
            matInput
            type="search"
            [ngModel]="searchQuery()"
            (ngModelChange)="onSearchChange($event)"
            placeholder="Article name or username"
            aria-label="Search by article name or username"
          />
          <mat-icon matSuffix aria-hidden="true">search</mat-icon>
        </mat-form-field>

        <!-- Date From -->
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>From date</mat-label>
          <input
            matInput
            [matDatepicker]="fromPicker"
            [ngModel]="dateFrom()"
            (ngModelChange)="onDateFromChange($event)"
            aria-label="Filter comments from date"
            placeholder="Start date"
          />
          <mat-datepicker-toggle matIconSuffix [for]="fromPicker" aria-label="Open from date calendar" />
          <mat-datepicker #fromPicker />
        </mat-form-field>

        <!-- Date To -->
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>To date</mat-label>
          <input
            matInput
            [matDatepicker]="toPicker"
            [ngModel]="dateTo()"
            (ngModelChange)="onDateToChange($event)"
            aria-label="Filter comments to date"
            placeholder="End date"
          />
          <mat-datepicker-toggle matIconSuffix [for]="toPicker" aria-label="Open to date calendar" />
          <mat-datepicker #toPicker />
        </mat-form-field>

        <!-- Sentiment multi-select -->
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Sentiment</mat-label>
          <mat-select
            multiple
            [ngModel]="selectedSentiments()"
            (ngModelChange)="onSentimentsChange($event)"
            aria-label="Filter by sentiment"
          >
            @for (s of sentimentOptions; track s) {
              <mat-option [value]="s">{{ s }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <!-- Article Type -->
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Article type</mat-label>
          <mat-select
            multiple
            [ngModel]="selectedArticleTypes()"
            (ngModelChange)="onArticleTypesChange($event)"
            aria-label="Filter by article type"
          >
            @for (t of articleTypes(); track t) {
              <mat-option [value]="t">{{ t }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <!-- Business Unit -->
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Business unit</mat-label>
          <mat-select
            multiple
            [ngModel]="selectedBusinessUnits()"
            (ngModelChange)="onBusinessUnitsChange($event)"
            aria-label="Filter by business unit"
          >
            @for (bu of businessUnits(); track bu) {
              <mat-option [value]="bu">{{ bu }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <!-- Department -->
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Department</mat-label>
          <mat-select
            multiple
            [ngModel]="selectedDepartments()"
            (ngModelChange)="onDepartmentsChange($event)"
            aria-label="Filter by department"
          >
            @for (d of departments(); track d) {
              <mat-option [value]="d">{{ d }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

      </div>
    </section>
  `,
})
export class FilterBarComponent implements OnInit {
  private readonly filterService = inject(SentimentFilterService);
  private readonly dataService = inject(CommentDataService);

  readonly sentimentOptions = SENTIMENT_OPTIONS;
  readonly articleTypes = this.dataService.uniqueArticleTypes;
  readonly businessUnits = this.dataService.uniqueBusinessUnits;
  readonly departments = this.dataService.uniqueDepartments;

  readonly searchQuery = signal('');
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);
  readonly selectedSentiments = signal<SentimentLabel[]>([]);
  readonly selectedArticleTypes = signal<string[]>([]);
  readonly selectedBusinessUnits = signal<string[]>([]);
  readonly selectedDepartments = signal<string[]>([]);

  ngOnInit(): void {
    const current = this.filterService.filter();
    this.searchQuery.set(current.searchQuery);
    this.dateFrom.set(current.dateFrom);
    this.dateTo.set(current.dateTo);
    this.selectedSentiments.set([...current.sentiments]);
    this.selectedArticleTypes.set([...current.articleTypes]);
    this.selectedBusinessUnits.set([...current.businessUnits]);
    this.selectedDepartments.set([...current.departments]);
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    this.filterService.updateFilter({ searchQuery: value });
  }

  onDateFromChange(value: Date | null): void {
    this.dateFrom.set(value);
    this.filterService.updateFilter({ dateFrom: value });
  }

  onDateToChange(value: Date | null): void {
    this.dateTo.set(value);
    this.filterService.updateFilter({ dateTo: value });
  }

  onSentimentsChange(value: SentimentLabel[]): void {
    this.selectedSentiments.set(value);
    this.filterService.updateFilter({ sentiments: value });
  }

  onArticleTypesChange(value: string[]): void {
    this.selectedArticleTypes.set(value);
    this.filterService.updateFilter({ articleTypes: value });
  }

  onBusinessUnitsChange(value: string[]): void {
    this.selectedBusinessUnits.set(value);
    this.filterService.updateFilter({ businessUnits: value });
  }

  onDepartmentsChange(value: string[]): void {
    this.selectedDepartments.set(value);
    this.filterService.updateFilter({ departments: value });
  }

  clearFilters(): void {
    this.filterService.clearFilters();
    this.searchQuery.set('');
    this.dateFrom.set(null);
    this.dateTo.set(null);
    this.selectedSentiments.set([]);
    this.selectedArticleTypes.set([]);
    this.selectedBusinessUnits.set([]);
    this.selectedDepartments.set([]);
  }
}
