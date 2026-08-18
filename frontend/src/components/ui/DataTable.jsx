import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import { EmptyState } from './EmptyState';
import { LoadingSkeleton } from './LoadingSkeleton';

export function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  sortBy,
  sortOrder = 'desc',
  onSort,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search query or filter parameters.',
  emptyAction,
  keyField = 'id',
  className,
}) {
  const isAllSelected = data.length > 0 && selectedIds.length === data.length;
  const isPartiallySelected = selectedIds.length > 0 && selectedIds.length < data.length;

  if (isLoading) {
    return <LoadingSkeleton type="table" rows={6} columns={columns.length + (onSelectRow ? 1 : 0)} />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div className={cn('w-full overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md no-scrollbar', className)}>
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-800/80 bg-slate-900/80 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {onSelectRow && (
              <th className="p-4 w-12 text-center">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = isPartiallySelected;
                  }}
                  onChange={(e) => onSelectAll && onSelectAll(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500/20 focus:ring-offset-0 cursor-pointer"
                />
              </th>
            )}
            {columns.map((col) => {
              const isCurrentSort = sortBy === col.key;

              return (
                <th
                  key={col.key}
                  className={cn(
                    'px-3.5 py-3 select-none whitespace-nowrap transition-colors duration-150',
                    col.sortable
                      ? 'cursor-pointer hover:text-white hover:bg-slate-800/50'
                      : 'text-slate-400',
                    isCurrentSort ? 'text-indigo-300 bg-indigo-950/20' : 'text-slate-400',
                    col.align === 'center' && 'text-center',
                    col.align === 'right' && 'text-right',
                    col.className
                  )}
                  onClick={() => {
                    if (col.sortable && onSort) {
                      onSort(col.key);
                    }
                  }}
                >
                  <div
                    className={cn(
                      'inline-flex items-center gap-2',
                      col.align === 'center' && 'justify-center',
                      col.align === 'right' && 'justify-end'
                    )}
                  >
                    <span>{col.header}</span>
                    {col.sortable && (
                      <span className="shrink-0">
                        {isCurrentSort ? (
                          sortOrder === 'asc' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-indigo-400 stroke-[2.5]" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-indigo-400 stroke-[2.5]" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 opacity-50 hover:opacity-100 transition-opacity" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50">
          {data.map((row, idx) => {
            const rowId = row[keyField];
            const isSelected = selectedIds.includes(rowId);

            return (
              <tr
                key={rowId || idx}
                className={cn(
                  'transition-colors duration-150 hover:bg-slate-800/40',
                  isSelected && 'bg-indigo-950/20 hover:bg-indigo-950/30'
                )}
              >
                {onSelectRow && (
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectRow(rowId)}
                      className="rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500/20 focus:ring-offset-0 cursor-pointer"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-3.5 py-3 text-slate-300 align-middle',
                      col.align === 'center' && 'text-center',
                      col.align === 'right' && 'text-right',
                      col.className
                    )}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
