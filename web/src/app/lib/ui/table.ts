import { Directive } from '@angular/core';

/**
 * shadcn-style table parts:
 *
 * ```html
 * <table ui-table>
 *   <thead ui-table-header><tr ui-table-row><th ui-table-head>Invoice</th>…</tr></thead>
 *   <tbody ui-table-body><tr ui-table-row><td ui-table-cell>…</td></tr></tbody>
 * </table>
 * ```
 */
@Directive({ selector: 'table[ui-table]', host: { class: 'w-full caption-bottom text-sm' } })
export class UiTable {}

@Directive({
  selector: 'thead[ui-table-header]',
  host: { class: '[&_tr]:border-b' },
})
export class UiTableHeader {}

@Directive({
  selector: 'tbody[ui-table-body]',
  host: { class: '[&_tr:last-child]:border-0' },
})
export class UiTableBody {}

@Directive({
  selector: 'tr[ui-table-row]',
  host: {
    class:
      'border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted',
  },
})
export class UiTableRow {}

@Directive({
  selector: 'th[ui-table-head]',
  host: {
    class:
      'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-muted-foreground',
  },
})
export class UiTableHead {}

@Directive({
  selector: 'td[ui-table-cell]',
  host: { class: 'p-2 align-middle' },
})
export class UiTableCell {}
