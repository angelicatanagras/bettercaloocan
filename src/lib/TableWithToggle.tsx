/**
 * Markdown table that shows as a readable list by default, with a toggle to
 * a table view (shadcn Table). Cell content keeps its formatting (bold,
 * links) in both views.
 */

import {
  Children,
  isValidElement,
  useId,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { List, Table as TableIcon } from 'lucide-react';
import { type TypographyTheme } from './typographyThemes';
import { cn } from './utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';

type ElementWithChildren = ReactElement<{
  children?: ReactNode;
  node?: { tagName?: string };
}>;

/** The HTML tag a rendered markdown element stands for. */
function tagOf(el: ElementWithChildren): string | undefined {
  if (typeof el.type === 'string') return el.type;
  return el.props.node?.tagName;
}

function elementsOf(children: ReactNode): ElementWithChildren[] {
  return Children.toArray(children).filter(
    isValidElement
  ) as ElementWithChildren[];
}

/** Header cells and body rows of a rendered markdown table. */
function parseTable(children: ReactNode) {
  const headers: ReactNode[] = [];
  const rows: ReactNode[][] = [];

  const visit = (nodes: ReactNode, inHead: boolean) => {
    for (const el of elementsOf(nodes)) {
      const tag = tagOf(el);
      if (tag === 'thead') visit(el.props.children, true);
      else if (tag === 'tbody') visit(el.props.children, false);
      else if (tag === 'tr') {
        const cells = elementsOf(el.props.children).map(
          cell => cell.props.children
        );
        if (inHead) headers.push(...cells);
        else rows.push(cells);
      } else visit(el.props.children, inHead);
    }
  };
  visit(children, false);
  return { headers, rows };
}

export const TableWithToggle = ({
  children,
}: {
  children: ReactNode;
  theme?: TypographyTheme;
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'table'>('table');
  const groupId = useId();
  const { headers, rows } = useMemo(() => parseTable(children), [children]);

  return (
    <div className="mb-5">
      <div className="mb-2 flex justify-end">
        <div
          role="group"
          aria-labelledby={`${groupId}-label`}
          className="inline-flex items-center rounded-md border border-gray-200 bg-gray-50 p-0.5 text-xs"
        >
          <span id={`${groupId}-label`} className="sr-only">
            Show as
          </span>
          {(['table', 'list'] as const).map(mode => {
            const Icon = mode === 'table' ? TableIcon : List;
            const active = viewMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => setViewMode(mode)}
                className={`flex items-center gap-1 rounded px-2 py-0.5 font-medium transition-colors ${
                  active
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                {mode === 'table' ? 'Table' : 'List'}
              </button>
            );
          })}
        </div>
      </div>

      {viewMode === 'list' ? (
        <ul className="space-y-3">
          {rows.map((cells, r) => (
            <li
              key={r}
              className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5"
            >
              <p className="mb-3 font-heading text-base font-semibold text-gray-900">
                {cells[0]}
              </p>
              <dl className="grid gap-x-6 gap-y-2.5 text-[15px] sm:grid-cols-[9rem_1fr]">
                {headers.slice(1).map((header, c) => (
                  <div key={c} className="contents">
                    <dt className="text-sm text-gray-500">{header}</dt>
                    <dd className="-mt-2 leading-relaxed text-gray-800 sm:mt-0">
                      {cells[c + 1]}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white">
          <Table className="min-w-[36rem] text-[14px]">
            <TableHeader className="bg-gray-50">
              <TableRow className="hover:bg-transparent">
                {headers.map((h, i) => (
                  <TableHead key={i} className="h-9">
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((cells, r) => (
                <TableRow key={r}>
                  {cells.map((cell, c) => (
                    <TableCell
                      key={c}
                      className={cn(
                        'py-2.5 leading-snug',
                        c === 0 && 'font-medium text-gray-900'
                      )}
                    >
                      {cell}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};
