import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Truck, Plus, Edit, Trash2, Mail, Phone, MapPin, User, Package, RefreshCw } from 'lucide-react';
import { supplierService } from '../../services/supplierService';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { DataTable } from '../../components/ui/DataTable';
import { SearchInput } from '../../components/ui/SearchInput';
import { Pagination } from '../../components/ui/Pagination';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ConfirmationDialog } from '../../components/ui/ConfirmationDialog';
import { Input } from '../../components/ui/Input';

export function SuppliersPage() {
  const toast = useToast();
  const [suppliers, setSuppliers] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
  const [isLoading, setIsLoading] = useState(true);

  // Search & Sort state
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [deletingSupplier, setDeletingSupplier] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const loadSuppliers = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await supplierService.getSuppliers({
        page,
        per_page: 10,
        search: debouncedSearch,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setSuppliers(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch {
      toast.error('Failed to load suppliers.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, sortBy, sortOrder, toast]);

  useEffect(() => {
    loadSuppliers(1);
  }, [loadSuppliers]);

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
    setValue,
    formState: { errors },
  } = useForm();

  const handleOpenCreate = () => {
    reset({ name: '', contact_person: '', phone: '', email: '', address: '' });
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (supp) => {
    setEditingSupplier(supp);
    setValue('name', supp.name);
    setValue('contact_person', supp.contact_person || '');
    setValue('phone', supp.phone || '');
    setValue('email', supp.email || '');
    setValue('address', supp.address || '');
  };

  const onSubmitSupplier = async (data) => {
    setIsSubmitting(true);
    try {
      if (editingSupplier) {
        await supplierService.updateSupplier(editingSupplier.id, data);
        toast.success(`Supplier '${data.name}' updated.`);
        setEditingSupplier(null);
      } else {
        await supplierService.createSupplier(data);
        toast.success(`Supplier '${data.name}' registered.`);
        setIsCreateOpen(false);
      }
      loadSuppliers(meta.current_page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving supplier.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSupplier = async () => {
    if (!deletingSupplier) return;
    setIsSubmitting(true);
    try {
      await supplierService.deleteSupplier(deletingSupplier.id);
      toast.success(`Supplier '${deletingSupplier.name}' removed.`);
      setDeletingSupplier(null);
      loadSuppliers(meta.current_page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete supplier.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Supplier / Vendor',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{row.name}</p>
            {row.contact_person && (
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <User className="w-3 h-3 text-slate-500" /> {row.contact_person}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Contact Channels',
      sortable: true,
      render: (row) => (
        <div className="space-y-1 text-xs text-slate-300">
          {row.email && (
            <div className="flex items-center gap-1.5 text-slate-300">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <span>{row.email}</span>
            </div>
          )}
          {row.phone && (
            <div className="flex items-center gap-1.5 text-slate-400">
              <Phone className="w-3.5 h-3.5 text-slate-500" />
              <span>{row.phone}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'address',
      header: 'Logistics Facility / Address',
      render: (row) => (
        <div className="flex items-start gap-1.5 text-xs text-slate-400 max-w-xs">
          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
          <span className="truncate">{row.address || 'Address not specified'}</span>
        </div>
      ),
    },
    {
      key: 'products_count',
      header: 'Catalog Units',
      sortable: true,
      align: 'center',
      render: (row) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-slate-800 text-slate-200 border border-slate-700">
          <Package className="w-3 h-3 text-emerald-400" />
          {row.products_count || 0} products
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => handleOpenEdit(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition"
            title="Edit Supplier"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeletingSupplier(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
            title="Delete Supplier"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
            Supplier Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Maintain authorized vendor contacts, distribution hubs, and procurement pipelines.
          </p>
        </div>

        <Button variant="emerald" icon={Plus} onClick={handleOpenCreate}>
          Register Supplier
        </Button>
      </div>

      {/* Search and Toolbar */}
      <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search supplier name, contact, or email..."
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          onClick={() => {
            setSearch('');
            setSortBy('name');
            setSortOrder('asc');
            loadSuppliers(1);
          }}
        >
          Reset
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={suppliers}
        isLoading={isLoading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyTitle="No suppliers listed"
        emptyDescription="Add suppliers to associate with inbound inventory purchase orders."
      />

      <Pagination
        currentPage={meta.current_page}
        lastPage={meta.last_page}
        total={meta.total}
        perPage={meta.per_page}
        onPageChange={(page) => loadSuppliers(page)}
      />

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isCreateOpen || !!editingSupplier}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingSupplier(null);
        }}
        title={editingSupplier ? 'Edit Supplier Details' : 'Register New Supplier'}
        subtitle="Specify vendor contacts and logistics address"
      >
        <form onSubmit={handleSubmit(onSubmitSupplier)} className="space-y-4">
          <Input
            label="Supplier Company Name *"
            placeholder="e.g. Apple Enterprise Logistics"
            error={errors.name?.message}
            {...register('name', { required: 'Company name is required' })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contact Person"
              placeholder="e.g. Marcus Vance"
              {...register('contact_person')}
            />
            <Input
              label="Phone Number"
              placeholder="+1 (408) 996-1010"
              {...register('phone')}
            />
          </div>

          <Input
            label="Business Email"
            type="email"
            placeholder="contact@vendor-logistics.com"
            {...register('email')}
          />

          <Input
            label="Warehouse / Facility Address"
            placeholder="Street address, City, Country"
            {...register('address')}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                setEditingSupplier(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="emerald" isLoading={isSubmitting}>
              {editingSupplier ? 'Save Changes' : 'Register Supplier'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={!!deletingSupplier}
        onClose={() => setDeletingSupplier(null)}
        onConfirm={handleDeleteSupplier}
        title="Delete Supplier"
        message={`Are you sure you want to delete '${deletingSupplier?.name}'?`}
        isLoading={isSubmitting}
      />
    </div>
  );
}
