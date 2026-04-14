import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { SentimentFilterService } from '../../../core/services/sentiment-filter.service';
import { ArticleRow, SentimentLabel } from '../../../core/models/comment.model';

type SortField = keyof ArticleRow;

const SENTIMENT_CHIP_CLASSES: Record<SentimentLabel, string> = {
  POSITIVE: 'bg-green-100 text-green-800',
  NEGATIVE: 'bg-red-100 text-red-800',
  NEUTRAL: 'bg-slate-100 text-slate-800',
  MIXED: 'bg-yellow-100 text-yellow-800',
};

const PAGE_SIZE_OPTIONS = [5, 10, 25];
const DEFAULT_PAGE_SIZE = 10;

@Component({
  selector: 'app-articles-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatChipsModule,
  ],
  template: `
    <article
      class="bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden"
      aria-labelledby="articles-table-title"
    >
      <div class="p-5 border-b border-gray-100">
        <h2 id="articles-table-title" class="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <span class="inline-block w-2 h-2 rounded-full bg-purple-500" aria-hidden="true"></span>
          Top Articles
          <span class="ml-auto text-xs font-normal text-gray-400">
            {{ totalRows() }} articles
          </span>
        </h2>
      </div>

      <div class="overflow-x-auto">
        <table
          mat-table
          [dataSource]="pagedRows()"
          matSort
          (matSortChange)="onSortChange($event)"
          class="w-full"
          role="grid"
          aria-label="Articles sentiment summary table"
        >
          <ng-container matColumnDef="articleName">
            <th mat-header-cell *matHeaderCellDef mat-sort-header scope="col" class="text-xs font-semibold text-gray-600">Article</th>
            <td mat-cell *matCellDef="let row" class="text-sm text-gray-800 max-w-xs truncate" [title]="row.articleName">
              {{ row.articleName }}
            </td>
          </ng-container>

          <ng-container matColumnDef="articleType">
            <th mat-header-cell *matHeaderCellDef mat-sort-header scope="col" class="text-xs font-semibold text-gray-600">Type</th>
            <td mat-cell *matCellDef="let row">
              <span class="text-xs bg-amber-50 text-blue-900 px-2 py-0.5 rounded-full font-medium">
                {{ row.articleType }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="totalComments">
            <th mat-header-cell *matHeaderCellDef mat-sort-header scope="col" class="text-xs font-semibold text-gray-600">Comments</th>
            <td mat-cell *matCellDef="let row" class="text-sm font-medium text-gray-700">
              {{ row.totalComments }}
            </td>
          </ng-container>

          <ng-container matColumnDef="positivePercent">
            <th mat-header-cell *matHeaderCellDef mat-sort-header scope="col" class="text-xs font-semibold text-gray-600">Positive %</th>
            <td mat-cell *matCellDef="let row" class="text-sm font-medium text-green-600">
              {{ row.positivePercent }}%
            </td>
          </ng-container>

          <ng-container matColumnDef="negativePercent">
            <th mat-header-cell *matHeaderCellDef mat-sort-header scope="col" class="text-xs font-semibold text-gray-600">Negative %</th>
            <td mat-cell *matCellDef="let row" class="text-sm font-medium text-red-600">
              {{ row.negativePercent }}%
            </td>
          </ng-container>

          <ng-container matColumnDef="dominantSentiment">
            <th mat-header-cell *matHeaderCellDef scope="col" class="text-xs font-semibold text-gray-600">Dominant</th>
            <td mat-cell *matCellDef="let row">
              <span
                class="text-xs px-2 py-0.5 rounded-full font-semibold"
                [class]="sentimentClass(row.dominantSentiment)"
                [attr.aria-label]="'Dominant sentiment: ' + row.dominantSentiment"
              >
                {{ row.dominantSentiment }}
              </span>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns" class="bg-gray-50"></tr>
          <tr
            mat-row
            *matRowDef="let row; columns: displayedColumns;"
            class="hover:bg-gray-50 transition-colors"
          ></tr>

          <tr *matNoDataRow>
            <td [attr.colspan]="displayedColumns.length" class="p-6 text-center text-sm text-gray-400">
              No articles match the current filters.
            </td>
          </tr>
        </table>
      </div>

      <mat-paginator
        [length]="totalRows()"
        [pageSize]="pageSize()"
        [pageSizeOptions]="pageSizeOptions"
        [pageIndex]="pageIndex()"
        (page)="onPageChange($event)"
        aria-label="Articles table pagination"
        showFirstLastButtons
      />
    </article>
  `,
})
export class ArticlesTableComponent {
  private readonly filterService = inject(SentimentFilterService);

  readonly displayedColumns = [
    'articleName',
    'articleType',
    'totalComments',
    'positivePercent',
    'negativePercent',
    'dominantSentiment',
  ];
  readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  private readonly sortState = signal<Sort>({ active: 'totalComments', direction: 'desc' });
  readonly pageIndex = signal(0);
  readonly pageSize = signal(DEFAULT_PAGE_SIZE);

  readonly sortedRows = computed(() => {
    const rows = [...this.filterService.articleRows()];
    const sort = this.sortState();
    if (!sort.active || sort.direction === '') return rows;

    return rows.sort((a, b) => {
      const dir = sort.direction === 'asc' ? 1 : -1;
      const valA = a[sort.active as SortField];
      const valB = b[sort.active as SortField];
      if (typeof valA === 'number' && typeof valB === 'number') return (valA - valB) * dir;
      return String(valA).localeCompare(String(valB)) * dir;
    });
  });

  readonly totalRows = computed(() => this.sortedRows().length);

  readonly pagedRows = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.sortedRows().slice(start, start + this.pageSize());
  });

  onSortChange(sort: Sort): void {
    this.sortState.set(sort);
    this.pageIndex.set(0);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  sentimentClass(sentiment: SentimentLabel): string {
    return SENTIMENT_CHIP_CLASSES[sentiment];
  }
}
