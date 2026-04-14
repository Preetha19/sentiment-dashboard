import { Directive, Input } from '@angular/core';
import { ChartData, ChartOptions, ChartType } from 'chart.js';

/**
 * Stub for BaseChartDirective (ng2-charts v6) used in unit tests.
 * Prevents chart.js canvas rendering in JSDOM where it is unsupported.
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'canvas[baseChart]',
  standalone: true,
})
export class BaseChartDirectiveStub {
  @Input() data?: ChartData;
  @Input() options?: ChartOptions;
  @Input() type?: ChartType;
  @Input() plugins?: unknown[];
}
