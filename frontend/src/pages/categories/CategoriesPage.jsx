import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Layers, Plus, Edit, Trash2, Package, RefreshCw } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { DataTable } from '../../components/ui/DataTable';
import { SearchInput } from '../../components/ui/SearchInput';
import { Pagination } from '../../components/ui/Pagination';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { ConfirmationDialog } from '../../components/ui/ConfirmationDialog';
import { Input } from '../../components/ui/Input';
import { formatDate } from '../../utils/formatters';

export function CategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
  const [isLoading, setIsLoading] = useState(true);

  // Search & Sort state
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const loadCategories = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const res = await categoryService.getCategories({
        page,
        per_page: 10,
        search: debouncedSearch,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setCategories(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch {
      toast.error('Failed to load categories.');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, sortBy, sortOrder, toast]);

  useEffect(() => {
    loadCategories(1);
  }, [loadCategories]);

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
    reset({ name: '', slug: '', description: '' });
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setValue('name', cat.name);
    setValue('slug', cat.slug);
    setValue('description', cat.description || '');
  };

  const onSubmitCategory = async (data) => {
    setIsSubmitting(true);
    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.id, data);
        toast.success(`Category '${data.name}' updated successfully.`);
        setEditingCategory(null);
      } else {
        await categoryService.createCategory(data);
        toast.success(`Category '${data.name}' created successfully.`);
        setIsCreateOpen(false);
      }
      loadCategories(meta.current_page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deletingCategory) return;
    setIsSubmitting(true);
    try {
      await categoryService.deleteCategory(deletingCategory.id);
      toast.success(`Category '${deletingCategory.name}' deleted.`);
      setDeletingCategory(null);
      loadCategories(meta.current_page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Category Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{row.name}</p>
            <p className="font-mono text-[11px] text-slate-500">{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{row.description || '-'}</span>,
    },
    {
      key: 'products_count',
      header: 'Linked SKUs',
      sortable: true,
      align: 'center',
      render: (row) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-slate-800 text-slate-200 border border-slate-700">
          <Package className="w-3 h-3 text-indigo-400" />
          {row.products_count || 0} products
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Created Date',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-400">{formatDate(row.created_at)}</span>,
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
            title="Edit Category"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDeletingCategory(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
            title="Delete Category"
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
            Product Categories
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Organize catalog classification, hierarchy, and department mapping.
          </p>
        </div>

        <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
          New Category
        </Button>
      </div>

      {/* Search and Filter toolbar */}
      <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search category name or description..."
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
            loadCategories(1);
          }}
        >
          Reset
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={categories}
        isLoading={isLoading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyTitle="No categories created"
        emptyDescription="Create categories to organize your inventory products."
      />

      <Pagination
        currentPage={meta.current_page}
        lastPage={meta.last_page}
        total={meta.total}
        perPage={meta.per_page}
        onPageChange={(page) => loadCategories(page)}
      />

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isCreateOpen || !!editingCategory}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingCategory(null);
        }}
        title={editingCategory ? 'Edit Category' : 'Create New Category'}
        subtitle="Manage category naming and taxonomy"
      >
        <form onSubmit={handleSubmit(onSubmitCategory)} className="space-y-4">
          <Input
            label="Category Name *"
            placeholder="e.g. Computing & Laptops"
            error={errors.name?.message}
            {...register('name', { required: 'Category name is required' })}
          />

          <Input
            label="URL Slug (Optional)"
            placeholder="computing-laptops (auto-generated if empty)"
            {...register('slug')}
          />

          <Input
            label="Description"
            placeholder="Brief scope of products in this category"
            {...register('description')}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                setEditingCategory(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={!!deletingCategory}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDeleteCategory}
        title="Delete Category"
        message={`Are you sure you want to delete '${deletingCategory?.name}'? Note: Categories with linked products cannot be deleted until products are reassigned.`}
        isLoading={isSubmitting}
      />
    </div>
  );
}
