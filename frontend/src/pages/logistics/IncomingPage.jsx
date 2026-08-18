import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import {
  ArrowDownLeft, Plus, RefreshCw, Ban, AlertTriangle,
  Package, CheckCircle, ShieldAlert,
} from 'lucide-react';
import { incomingService } from '../../services/incomingService';
import { outgoingService } from '../../services/outgoingService';
import { productService } from '../../services/productService';
import { supplierService } from '../../services/supplierService';
import { useToast } from '../../hooks/useToast';
import { useAuth } from '../../hooks/useAuth';
import { useDebounce } from '../../hooks/useDebounce';
import { DataTable } from '../../components/ui/DataTable';
import { Pagination } from '../../components/ui/Pagination';
import { SearchInput } from '../../components/ui/SearchInput';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { formatCurrency, formatDate } from '../../utils/formatters';

function VoidModal({ record, type, onClose, onSuccess }) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const handleVoid = async () => {
    if (!reason.trim() || reason.trim().length < 5) {
      toast.error('Please enter a reason (minimum 5 characters).');
      return;
    }
    setIsSubmitting(true);
    try {
      let res;
      if (type === 'incoming') {
        res = await incomingService.voidIncomingGood(record.id, reason.trim());
      } else {
        res = await outgoingService.voidOutgoingGood(record.id, reason.trim());
      }
      toast.success(res.message || 'Record voided and stock reversed successfully.');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to void this record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={!!record}
      onClose={onClose}
      title="Void & Reverse Stock Entry"
      subtitle="This action is irreversible. A compensating transaction will be logged in the audit ledger."
    >
      <div className="space-y-4">
        {/* Warning Banner */}
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200 space-y-1">
            <p className="font-semibold text-amber-300">What will happen:</p>
            <ul className="list-disc list-inside space-y-0.5 text-amber-200/80">
              {type === 'incoming' ? (
                <>
                  <li>Stock of <strong>{record?.product?.name}</strong> will be <strong>decreased by {record?.quantity} unit(s)</strong></li>
                  <li>Original receipt <strong>{record?.reference_no}</strong> will be marked as VOIDED</li>
                  <li>A <code className="font-mono bg-amber-900/50 px-1 rounded">VOID-IN</code> reversal transaction will be logged in the audit ledger</li>
                </>
              ) : (
                <>
                  <li>Stock of <strong>{record?.product?.name}</strong> will be <strong>restored by {record?.quantity} unit(s)</strong></li>
                  <li>Original dispatch <strong>{record?.reference_no}</strong> will be marked as VOIDED</li>
                  <li>A <code className="font-mono bg-amber-900/50 px-1 rounded">VOID-OUT</code> reversal transaction will be logged in the audit ledger</li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Record Summary */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Reference</span>
            <span className="font-mono text-slate-200">{record?.reference_no}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Product</span>
            <span className="text-slate-200">{record?.product?.name}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Quantity</span>
            <span className="font-mono font-bold text-rose-300">{record?.quantity} unit(s)</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Date</span>
            <span className="text-slate-200">{formatDate(record?.incoming_date || record?.outgoing_date)}</span>
          </div>
        </div>

        {/* Void Reason */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Void Reason <span className="text-rose-400">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="e.g. Wrong product entered, duplicate receipt, data entry error..."
            className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-rose-500/60 focus:ring-2 focus:ring-rose-500/20 resize-none transition"
          />
          <p className="text-[11px] text-slate-500 mt-1">{reason.length}/500 characters (minimum 5)</p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleVoid}
            isLoading={isSubmitting}
            icon={Ban}
          >
            Confirm Void & Reverse Stock
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function IncomingPage() {
  const toast = useToast();
  const { isAdmin } = useAuth();
  const [incomingList, setIncomingList] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('incoming_date');
  const [sortOrder, setSortOrder] = useState('desc');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [voidingRecord, setVoidingRecord] = useState(null);

  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const debouncedSearch = useDebounce(search, 350);

  const loadIncoming = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const res = await incomingService.getIncomingGoods({
          page,
          per_page: 10,
          search: debouncedSearch,
          sort_by: sortBy,
          sort_order: sortOrder,
        });
        setIncomingList(res.data || []);
        if (res.meta) setMeta(res.meta);
      } catch {
        toast.error('Failed to load incoming shipments.');
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, sortBy, sortOrder, toast]
  );

  useEffect(() => {
    loadIncoming(1);
  }, [loadIncoming]);

  useEffect(() => {
    async function loadOptions() {
      try {
        const [prodRes, suppRes] = await Promise.all([
          productService.getProducts({ per_page: 100 }),
          supplierService.getAllSuppliers(),
        ]);
        setProducts(prodRes.data || []);
        setSuppliers(suppRes.data || []);
      } catch {}
    }
    loadOptions();
  }, []);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: { incoming_date: new Date().toISOString().slice(0, 10) },
  });

  const selectedProductId = watch('product_id');
  const selectedProduct = products.find((p) => String(p.id) === String(selectedProductId));

  useEffect(() => {
    if (selectedProduct) {
      if (selectedProduct.supplier_id) setValue('supplier_id', selectedProduct.supplier_id);
      if (selectedProduct.purchase_price) setValue('unit_cost', selectedProduct.purchase_price);
    }
  }, [selectedProduct, setValue]);

  const handleOpenModal = () => {
    reset({
      product_id: products[0]?.id || '',
      supplier_id: suppliers[0]?.id || '',
      quantity: 10,
      unit_cost: products[0]?.purchase_price || 0,
      incoming_date: new Date().toISOString().slice(0, 10),
      reference_no: 'IN-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
      notes: '',
    });
    setIsModalOpen(true);
  };

  const onSubmitReceipt = async (data) => {
    setIsSubmitting(true);
    try {
      const res = await incomingService.receiveStock(data);
      toast.success(res.message || 'Incoming stock recorded successfully.');
      setIsModalOpen(false);
      loadIncoming(1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error processing stock receipt.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'reference_no',
      header: 'Receipt Ref #',
      sortable: true,
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span
            title={row.reference_no}
            className={`inline-block max-w-[120px] truncate font-mono font-bold text-xs px-2 py-0.5 rounded-md border align-middle ${
              row.is_voided
                ? 'text-slate-500 bg-slate-800/60 border-slate-700 line-through'
                : 'text-emerald-400 bg-emerald-950/40 border-emerald-500/20'
            }`}
          >
            {row.reference_no}
          </span>
          {row.is_voided && (
            <span className="inline-flex items-center gap-1 text-[10px] text-rose-400 font-semibold">
              <Ban className="w-2.5 h-2.5" /> VOIDED
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'product',
      header: 'Item Received',
      render: (row) => (
        <div className={`flex items-center gap-2.5 ${row.is_voided ? 'opacity-50' : ''}`}>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <ArrowDownLeft className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 max-w-[140px] sm:max-w-[170px]">
            <p className="font-semibold text-white text-xs truncate" title={row.product?.name}>{row.product?.name || 'Product'}</p>
            <p className="font-mono text-[10px] text-slate-500 truncate">{row.product?.product_code}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'supplier',
      header: 'Supplier',
      render: (row) => (
        <div className="max-w-[120px] truncate" title={row.supplier?.name || '-'}>
          <span className={`text-xs text-slate-300 truncate block ${row.is_voided ? 'opacity-50' : ''}`}>{row.supplier?.name || '-'}</span>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty In',
      sortable: true,
      align: 'center',
      render: (row) => (
        <span className={`inline-block whitespace-nowrap font-mono font-bold text-xs px-2 py-0.5 rounded-lg border ${
          row.is_voided
            ? 'text-slate-500 bg-slate-800/30 border-slate-700 line-through'
            : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
        }`}>
          +{row.quantity}
        </span>
      ),
    },
    {
      key: 'unit_cost',
      header: 'Cost / Total',
      sortable: true,
      render: (row) => (
        <div className={`whitespace-nowrap ${row.is_voided ? 'opacity-50' : ''}`}>
          <p className="font-semibold text-white text-xs">{formatCurrency(row.unit_cost)}</p>
          <p className="text-[10px] text-slate-400">Tot: {formatCurrency(row.total_cost)}</p>
        </div>
      ),
    },
    {
      key: 'operator',
      header: 'By',
      render: (row) => (
        <span className={`text-xs text-slate-400 max-w-[80px] truncate block ${row.is_voided ? 'opacity-50' : ''}`} title={row.user?.name}>
          {row.user?.name || 'Staff'}
        </span>
      ),
    },
    {
      key: 'incoming_date',
      header: 'Date',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400 whitespace-nowrap">{formatDate(row.incoming_date)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (row) => (
        <div className="whitespace-nowrap flex items-center justify-center">
          {row.is_voided ? (
            <span className="text-[10px] text-slate-500 font-mono">Voided</span>
          ) : isAdmin ? (
            <button
              onClick={() => setVoidingRecord(row)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-amber-400 hover:text-white bg-amber-500/10 hover:bg-amber-500 border border-amber-500/30 hover:border-amber-500 transition-all duration-150 shadow-sm"
              title="Void this receipt and reverse stock (Admin only)"
            >
              <Ban className="w-3.5 h-3.5" />
              Void
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 font-mono cursor-not-allowed" title="Only Admins can void records">
              <ShieldAlert className="w-3 h-3" /> Admin
            </span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
            Incoming Stock (Restock)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Log inbound warehouse shipments.
            {isAdmin && <> Use <strong className="text-amber-400">Void</strong> to reverse erroneous entries.</>}
          </p>
        </div>
        <Button variant="emerald" icon={Plus} onClick={handleOpenModal}>
          Receive Inbound Stock
        </Button>
      </div>

      <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by reference # or SKU..." />
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={() => { setSearch(''); setSortBy('incoming_date'); setSortOrder('desc'); loadIncoming(1); }}>
          Reset
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={incomingList}
        isLoading={isLoading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyTitle="No incoming shipments"
        emptyDescription="Log incoming receipts to replenish warehouse inventory."
      />

      <Pagination
        currentPage={meta.current_page}
        lastPage={meta.last_page}
        total={meta.total}
        perPage={meta.per_page}
        onPageChange={(page) => loadIncoming(page)}
      />

      {/* Receive Stock Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Inbound Stock Receipt" subtitle="Automatically updates on-hand stock and appends an audit log.">
        <form onSubmit={handleSubmit(onSubmitReceipt)} className="space-y-4">
          <Input label="Receipt Reference / Tracking #" placeholder="IN-YYYYMMDD-XXXX" error={errors.reference_no?.message} {...register('reference_no')} />
          <Select label="Product to Restock *" error={errors.product_id?.message} options={products.map((p) => ({ value: p.id, label: `${p.product_code} — ${p.name} (On-hand: ${p.stock})` }))} {...register('product_id', { required: 'Please select a product' })} />
          <Select label="Delivering Supplier" options={suppliers.map((s) => ({ value: s.id, label: s.name }))} {...register('supplier_id')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Quantity Received *" type="number" min="1" placeholder="e.g. 50" error={errors.quantity?.message} {...register('quantity', { required: 'Quantity is required', min: { value: 1, message: 'Minimum 1 unit' } })} />
            <Input label="Unit Cost ($)" type="number" step="0.01" placeholder="0.00" {...register('unit_cost')} />
          </div>
          <Input label="Receipt Date *" type="date" error={errors.incoming_date?.message} {...register('incoming_date', { required: 'Date is required' })} />
          <Input label="Inspection Remarks / Batch Notes" placeholder="e.g. Pallet 4 inspected, seal intact" {...register('notes')} />
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="emerald" isLoading={isSubmitting} icon={ArrowDownLeft}>Confirm Inbound Stock</Button>
          </div>
        </form>
      </Modal>

      {/* Void Confirmation Modal */}
      <VoidModal
        record={voidingRecord}
        type="incoming"
        onClose={() => setVoidingRecord(null)}
        onSuccess={() => loadIncoming(meta.current_page)}
      />
    </div>
  );
}
