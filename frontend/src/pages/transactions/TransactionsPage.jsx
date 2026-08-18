import React, { useState, useEffect, useCallback } from 'react';
import {
  Receipt,
  FileSpreadsheet,
  FileText,
  Filter,
  RefreshCw,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  User,
} from 'lucide-react';
import { transactionService } from '../../services/transactionService';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { DataTable } from '../../components/ui/DataTable';
import { Pagination } from '../../components/ui/Pagination';
import { SearchInput } from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { exportTransactionsToPdf } from '../../utils/exportPdf';
import { formatDateTime } from '../../utils/formatters';

export function TransactionsPage() {
  const toast = useToast();
  const [transactions, setTransactions] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 15 });
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Sort
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('transaction_date');
  const [sortOrder, setSortOrder] = useState('desc');

  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const loadTransactions = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const res = await transactionService.getTransactions({
          page,
          per_page: 15,
          search: debouncedSearch,
          type,
          start_date: startDate,
          end_date: endDate,
          sort_by: sortBy,
          sort_order: sortOrder,
        });
        setTransactions(res.data || []);
        if (res.meta) setMeta(res.meta);
      } catch {
        toast.error('Failed to load transaction audit records.');
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, type, startDate, endDate, sortBy, sortOrder, toast]
  );

  useEffect(() => {
    loadTransactions(1);
  }, [loadTransactions]);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const handleExportCsv = async () => {
    setIsExportingCsv(true);
    try {
      await transactionService.exportCsv({
        search: debouncedSearch,
        type,
        start_date: startDate,
        end_date: endDate,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      toast.success('Transaction audit CSV downloaded successfully.');
    } catch {
      toast.error('CSV export failed.');
    } finally {
      setIsExportingCsv(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      let exportData = transactions;
      try {
        const res = await transactionService.getTransactions({
          per_page: 200,
          search: debouncedSearch,
          type,
          start_date: startDate,
          end_date: endDate,
          sort_by: sortBy,
          sort_order: sortOrder,
        });
        if (res.data && res.data.length > 0) {
          exportData = res.data;
        }
      } catch {
        // Fallback to loaded transactions
      }

      if (!exportData || exportData.length === 0) {
        toast.warning('No transaction records available to export.');
        return;
      }

      exportTransactionsToPdf(exportData, 'Warehouse Inventory Transactions Audit Report');
      toast.success(`PDF report generated successfully (${exportData.length} records).`);
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error(err.message || 'PDF export failed.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const columns = [
    {
      key: 'reference_no',
      header: 'Reference #',
      sortable: true,
      render: (row) => (
        <span
          title={row.reference_no}
          className="inline-block max-w-[150px] truncate font-mono font-bold text-xs text-slate-200 bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700 align-middle"
        >
          {row.reference_no}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      sortable: true,
      align: 'center',
      render: (row) => <StatusBadge status={row.type} />,
    },
    {
      key: 'product',
      header: 'Target Product',
      render: (row) => (
        <div>
          <p className="font-semibold text-white text-xs sm:text-sm">{row.product?.name || 'Product'}</p>
          <p className="font-mono text-[11px] text-slate-500">{row.product?.product_code}</p>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Movement Qty',
      sortable: true,
      align: 'center',
      render: (row) => (
        <span
          className={`font-mono font-bold text-xs px-2.5 py-1 rounded-lg border ${
            row.type === 'IN'
              ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
              : 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30'
          }`}
        >
          {row.quantity > 0 ? `+${row.quantity}` : row.quantity}
        </span>
      ),
    },
    {
      key: 'current_stock',
      header: 'Previous ➔ Final Stock',
      sortable: true,
      align: 'center',
      render: (row) => (
        <span className="font-mono text-xs text-slate-400">
          {row.previous_stock} ➔ <strong className="text-white">{row.current_stock}</strong>
        </span>
      ),
    },
    {
      key: 'operator',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-300">
          <User className="w-3.5 h-3.5 text-slate-500" />
          <span>{row.user?.name || 'System'}</span>
        </div>
      ),
    },
    {
      key: 'transaction_date',
      header: 'Timestamp',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{formatDateTime(row.transaction_date)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
            Transaction Audit Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Immutable log of all inventory movements, stock adjustments, and operator signatures.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={FileSpreadsheet}
            onClick={handleExportCsv}
            isLoading={isExportingCsv}
          >
            Export Excel/CSV
          </Button>

          <Button
            variant="primary"
            size="sm"
            icon={FileText}
            onClick={handleExportPdf}
            isLoading={isExportingPdf}
          >
            Export PDF
          </Button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="w-full md:w-80">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by reference, product, or note..."
          />
        </div>

        <div className="w-full md:w-36">
          <Select
            value={type}
            onChange={(e) => setType(e.target.value)}
            placeholder="All Types"
            options={[
              { value: '', label: 'All Types' },
              { value: 'IN', label: 'Stock In' },
              { value: 'OUT', label: 'Stock Out' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full md:w-36 bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
          <span className="text-slate-500 text-xs">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full md:w-36 bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          className="ml-auto"
          onClick={() => {
            setSearch('');
            setType('');
            setStartDate('');
            setEndDate('');
            setSortBy('transaction_date');
            setSortOrder('desc');
            loadTransactions(1);
          }}
        >
          Reset
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={transactions}
        isLoading={isLoading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyTitle="No transactions recorded"
        emptyDescription="All stock mutations will automatically log here."
      />

      <Pagination
        currentPage={meta.current_page}
        lastPage={meta.last_page}
        total={meta.total}
        perPage={meta.per_page}
        onPageChange={(page) => loadTransactions(page)}
      />
    </div>
  );
}
