import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export function Pagination({
  currentPage = 1,
  lastPage = 1,
  total = 0,
  perPage = 10,
  onPageChange,
}) {
  if (lastPage <= 1 && total === 0) return null;

  const startRecord = (currentPage - 1) * perPage + 1;
  const endRecord = Math.min(currentPage * perPage, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-2 text-xs text-slate-400">
      <div>
        Showing <span className="font-medium text-slate-200">{startRecord}</span> to{' '}
        <span className="font-medium text-slate-200">{endRecord}</span> of{' '}
        <span className="font-medium text-slate-200">{total}</span> results
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          icon={ChevronLeft}
        >
          Previous
        </Button>

        <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 font-medium text-slate-200">
          Page {currentPage} of {lastPage || 1}
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
          <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </div>
    </div>
  );
}
