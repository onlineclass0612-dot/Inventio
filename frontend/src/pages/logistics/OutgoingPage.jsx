import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import {
  ArrowUpRight, Plus, AlertCircle, RefreshCw, Ban, AlertTriangle,
  Package, ShieldAlert,
} from 'lucide-react';
import { outgoingService } from '../../services/outgoingService';
import { productService } from '../../services/productService';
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

function VoidModal({ record, onClose, onSuccess }) {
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
      const res = await outgoingService.voidOutgoingGood(record.id, reason.trim());
      toast.success(res.message || 'Dispatch voided and stock returned to warehouse.');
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
      title="Void & Reverse Dispatch Entry"
      subtitle="This will return the dispatched items back to warehouse stock and log a reversal in the audit ledger."
    >
      <div className="space-y-4">
        {/* Warning Banner */}
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200 space-y-1">
            <p className="font-semibold text-amber-300">What will happen:</p>
            <ul className="list-disc list-inside space-y-0.5 text-amber-200/80">
              <li>Stock of <strong>{record?.product?.name}</strong> will be <strong>restored by {record?.quantity} unit(s)</strong></li>
              <li>Original dispatch <strong>{record?.reference_no}</strong> will be marked as VOIDED</li>
              <li>A <code className="font-mono bg-amber-900/50 px-1 rounded">VOID-OUT</code> reversal transaction will be logged in the audit ledger</li>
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
            <span>Recipient</span>
            <span className="text-slate-200">{record?.recipient || 'Internal'}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Quantity to Return</span>
            <span className="font-mono font-bold text-emerald-400">+{record?.quantity} unit(s) back to stock</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Date</span>
            <span className="text-slate-200">{formatDate(record?.outgoing_date)}</span>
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
            placeholder="e.g. Order cancelled by recipient, item returned, wrong quantity dispatched..."
            className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-rose-500/60 focus:ring-2 focus:ring-rose-500/20 resize-none transition"
          />
          <p className="text-[11px] text-slate-500 mt-1">{reason.length}/500 characters (minimum 5)</p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button variant="danger" onClick={handleVoid} isLoading={isSubmitting} icon={Ban}>
            Confirm Void & Return Stock
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function OutgoingPage() {
  const toast = useToast();
  const { isAdmin } = useAuth();
  const [outgoingList, setOutgoingList] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('outgoing_date');
  const [sortOrder, setSortOrder] = useState('desc');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [voidingRecord, setVoidingRecord] = useState(null);

  const [products, setProducts] = useState([]);

  const debouncedSearch = useDebounce(search, 350);

  const loadOutgoing = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const res = await outgoingService.getOutgoingGoods({
          page,
          per_page: 10,
          search: debouncedSearch,
          sort_by: sortBy,
          sort_order: sortOrder,
        });
        setOutgoingList(res.data || []);
        if (res.meta) setMeta(res.meta);
      } catch {
        toast.error('Failed to load outgoing dispatches.');
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, sortBy, sortOrder, toast]
  );

  useEffect(() => {
    loadOutgoing(1);
  }, [loadOutgoing]);

  useEffect(() => {
    async function loadProductsList() {
      try {
        const res = await productService.getProducts({ per_page: 100 });
        setProducts(res.data || []);
      } catch {}
    }
    loadProductsList();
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
  } = useForm({ defaultValues: { outgoing_date: new Date().toISOString().slice(0, 10) } });

  const selectedProductId = watch('product_id');
  const enteredQty = parseInt(watch('quantity') || 0, 10);
  const selectedProduct = products.find((p) => String(p.id) === String(selectedProductId));
  const isOverdraw = selectedProduct ? enteredQty > selectedProduct.stock : false;

  useEffect(() => {
    if (selectedProduct?.selling_price) {
      setValue('unit_price', selectedProduct.selling_price);
    }
  }, [selectedProduct, setValue]);

  const handleOpenModal = () => {
    const defaultProd = products.find((p) => p.stock > 0) || products[0];
    reset({
      product_id: defaultProd?.id || '',
      quantity: 1,
      unit_price: defaultProd?.selling_price || 0,
      recipient: '',
      outgoing_date: new Date().toISOString().slice(0, 10),
      reference_no: 'OUT-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
      notes: '',
    });
    setIsModalOpen(true);
  };

  const onSubmitDispatch = async (data) => {
    if (isOverdraw) {
      toast.error(`Requested quantity (${enteredQty}) exceeds current stock (${selectedProduct?.stock}).`);
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await outgoingService.dispatchStock(data);
      toast.success(res.message || 'Outgoing dispatch recorded.');
      setIsModalOpen(false);
      loadOutgoing(1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error processing stock dispatch.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'reference_no',
      header: 'Dispatch Ref #',
      sortable: true,
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span
            title={row.reference_no}
            className={`inline-block max-w-[120px] truncate font-mono font-bold text-xs px-2 py-0.5 rounded-md border align-middle ${
              row.is_voided
                ? 'text-slate-500 bg-slate-800/60 border-slate-700 line-through'
                : 'text-indigo-300 bg-indigo-950/40 border-indigo-500/20'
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
      header: 'Item Dispatched',
      render: (row) => (
        <div className={`flex items-center gap-2.5 ${row.is_voided ? 'opacity-50' : ''}`}>
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 max-w-[140px] sm:max-w-[170px]">
            <p className="font-semibold text-white text-xs truncate" title={row.product?.name}>{row.product?.name || 'Product'}</p>
            <p className="font-mono text-[10px] text-slate-500 truncate">{row.product?.product_code}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'recipient',
      header: 'Destination',
      sortable: true,
      render: (row) => (
        <div className="max-w-[120px] truncate" title={row.recipient || 'Internal Requisition'}>
          <span className={`text-xs text-slate-300 font-medium truncate block ${row.is_voided ? 'opacity-50' : ''}`}>
            {row.recipient || 'Internal'}
          </span>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty Out',
      sortable: true,
      align: 'center',
      render: (row) => (
        <span className={`inline-block whitespace-nowrap font-mono font-bold text-xs px-2 py-0.5 rounded-lg border ${
          row.is_voided
            ? 'text-slate-500 bg-slate-800/30 border-slate-700 line-through'
            : 'text-indigo-300 bg-indigo-500/10 border-indigo-500/30'
        }`}>
          -{row.quantity}
        </span>
      ),
    },
    {
      key: 'unit_price',
      header: 'Price / Total',
      sortable: true,
      render: (row) => (
        <div className={`whitespace-nowrap ${row.is_voided ? 'opacity-50' : ''}`}>
          <p className="font-semibold text-white text-xs">{formatCurrency(row.unit_price)}</p>
          <p className="text-[10px] text-slate-400">Tot: {formatCurrency(row.total_price)}</p>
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
      key: 'outgoing_date',
      header: 'Date',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400 whitespace-nowrap">{formatDate(row.outgoing_date)}</span>,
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
              title="Void this dispatch and restore stock (Admin only)"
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
            Outgoing Stock (Dispatch)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Fulfill stock requisitions.
            {isAdmin && <> Use <strong className="text-amber-400">Void</strong> to reverse erroneous or cancelled dispatches.</>}
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={handleOpenModal}>
          Dispatch Outbound Stock
        </Button>
      </div>

      <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput value={search} onChange={setSearch} placeholder="Search dispatch ref #, SKU, or recipient..." />
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={() => { setSearch(''); setSortBy('outgoing_date'); setSortOrder('desc'); loadOutgoing(1); }}>
          Reset
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={outgoingList}
        isLoading={isLoading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyTitle="No outgoing dispatches"
        emptyDescription="Fulfill stock orders and dispatch items from inventory."
      />

      <Pagination
        currentPage={meta.current_page}
        lastPage={meta.last_page}
        total={meta.total}
        perPage={meta.per_page}
        onPageChange={(page) => loadOutgoing(page)}
      />

      {/* Dispatch Stock Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Fulfill Outbound Stock Dispatch" subtitle="Deducts on-hand stock and updates transaction ledger.">
        <form onSubmit={handleSubmit(onSubmitDispatch)} className="space-y-4">
          <Input label="Dispatch Reference / Order #" placeholder="OUT-YYYYMMDD-XXXX" {...register('reference_no')} />
          <Select label="Product to Issue *" error={errors.product_id?.message} options={products.map((p) => ({ value: p.id, label: `${p.product_code} — ${p.name} (Available: ${p.stock})` }))} {...register('product_id', { required: 'Please select a product' })} />
          {selectedProduct && (
            <div className={`p-3.5 rounded-xl border flex items-center justify-between ${selectedProduct.stock === 0 ? 'bg-rose-950/30 border-rose-500/30 text-rose-300' : selectedProduct.stock <= selectedProduct.min_stock ? 'bg-amber-950/30 border-amber-500/30 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>
              <div className="flex items-center gap-2">
                {selectedProduct.stock === 0 ? <AlertCircle className="w-4 h-4 text-rose-400" /> : <Package className="w-4 h-4 text-indigo-400" />}
                <span className="text-xs">Available: <strong className="font-mono text-white text-sm">{selectedProduct.stock} units</strong></span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Min: {selectedProduct.min_stock}</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Quantity to Dispatch *" type="number" min="1" placeholder="e.g. 5" error={errors.quantity?.message} {...register('quantity', { required: 'Quantity is required', min: { value: 1, message: 'Minimum 1 unit' } })} />
            <Input label="Unit Selling Price ($)" type="number" step="0.01" placeholder="0.00" {...register('unit_price')} />
          </div>
          {isOverdraw && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 flex items-center gap-2.5 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span><strong>Overdraw Guard:</strong> Requested ({enteredQty}) exceeds available stock ({selectedProduct?.stock}).</span>
            </div>
          )}
          <Input label="Recipient / Team / Department" placeholder="e.g. AI Research Lab, Floor 3" {...register('recipient')} />
          <Input label="Dispatch Date *" type="date" error={errors.outgoing_date?.message} {...register('outgoing_date', { required: 'Date is required' })} />
          <Input label="Requisition Notes" placeholder="e.g. Approved onboarding requisition" {...register('notes')} />
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting} disabled={isOverdraw || selectedProduct?.stock === 0} icon={ArrowUpRight}>Confirm Dispatch</Button>
          </div>
        </form>
      </Modal>

      {/* Void Modal */}
      <VoidModal
        record={voidingRecord}
        onClose={() => setVoidingRecord(null)}
        onSuccess={() => loadOutgoing(meta.current_page)}
      />
    </div>
  );
}
