import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import {
  Package,
  Plus,
  Trash2,
  Edit,
  Search,
  Filter,
  RefreshCw,
  AlertTriangle,
  Layers,
  Truck,
  DollarSign,
  Upload,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { supplierService } from '../../services/supplierService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { DataTable } from '../../components/ui/DataTable';
import { Pagination } from '../../components/ui/Pagination';
import { SearchInput } from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmationDialog } from '../../components/ui/ConfirmationDialog';
import { Input } from '../../components/ui/Input';
import { formatCurrency, formatNumber } from '../../utils/formatters';

export function ProductsPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, per_page: 10 });
  const [isLoading, setIsLoading] = useState(true);

  // Filter & Sort States
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedIds, setSelectedIds] = useState([]);

  // Master options
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  // Modal & File States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const debouncedSearch = useDebounce(search, 350);

  const loadProducts = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const res = await productService.getProducts({
          page,
          per_page: 10,
          search: debouncedSearch,
          category_id: categoryId,
          status,
          sort_by: sortBy,
          sort_order: sortOrder,
        });
        setProducts(res.data || []);
        if (res.meta) setMeta(res.meta);
      } catch (err) {
        toast.error('Failed to load products.');
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedSearch, categoryId, status, sortBy, sortOrder, toast]
  );

  useEffect(() => {
    loadProducts(1);
  }, [loadProducts]);

  useEffect(() => {
    async function loadMasters() {
      try {
        const [catRes, suppRes] = await Promise.all([
          categoryService.getAllCategories(),
          supplierService.getAllSuppliers(),
        ]);
        setCategories(catRes.data || []);
        setSuppliers(suppRes.data || []);
      } catch {
        // Silent fail
      }
    }
    loadMasters();
  }, []);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  // Form handling for Create / Edit Product
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  const handleOpenCreate = () => {
    setImageFile(null);
    setImagePreview('');
    reset({
      product_code: 'SKU-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
      name: '',
      category_id: categories[0]?.id || '',
      supplier_id: suppliers[0]?.id || '',
      purchase_price: '',
      selling_price: '',
      stock: 0,
      min_stock: 5,
      description: '',
      image_url: '',
    });
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setImageFile(null);
    setImagePreview(product.image_url || '');
    setValue('product_code', product.product_code);
    setValue('name', product.name);
    setValue('category_id', product.category_id);
    setValue('supplier_id', product.supplier_id || '');
    setValue('purchase_price', product.purchase_price);
    setValue('selling_price', product.selling_price);
    setValue('stock', product.stock);
    setValue('min_stock', product.min_stock);
    setValue('description', product.description || '');
    setValue('image_url', product.image_url || '');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image file size must be less than 2MB.');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview('');
    setValue('image_url', '');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmitProduct = async (data) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('product_code', data.product_code);
      formData.append('name', data.name);
      formData.append('category_id', data.category_id);
      if (data.supplier_id) formData.append('supplier_id', data.supplier_id);
      formData.append('purchase_price', data.purchase_price);
      formData.append('selling_price', data.selling_price);
      formData.append('stock', data.stock);
      formData.append('min_stock', data.min_stock);
      if (data.description) formData.append('description', data.description);

      if (imageFile) {
        formData.append('image', imageFile);
      } else if (data.image_url) {
        formData.append('image_url', data.image_url);
      }

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formData);
        toast.success(`Product '${data.name}' updated successfully.`);
        setEditingProduct(null);
      } else {
        await productService.createProduct(formData);
        toast.success(`Product '${data.name}' created and stored.`);
        setIsCreateOpen(false);
      }
      loadProducts(meta.current_page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Validation error while saving product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deletingProduct) return;
    setIsSubmitting(true);
    try {
      await productService.deleteProduct(deletingProduct.id);
      toast.success(`Product '${deletingProduct.name}' deleted.`);
      setDeletingProduct(null);
      loadProducts(meta.current_page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setIsSubmitting(true);
    try {
      const res = await productService.bulkDeleteProducts(selectedIds);
      toast.success(res.message || `${selectedIds.length} products deleted.`);
      setSelectedIds([]);
      setIsBulkDeleting(false);
      loadProducts(1);
    } catch (err) {
      toast.error('Bulk deletion failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Selection handlers
  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked) => {
    setSelectedIds(checked ? products.map((p) => p.id) : []);
  };

  // Table Columns Definition
  const columns = [
    {
      key: 'product_code',
      header: 'SKU / Code',
      sortable: true,
      render: (row) => (
        <span className="font-mono font-bold text-xs text-indigo-300 bg-indigo-950/40 px-2 py-1 rounded-md border border-indigo-500/20">
          {row.product_code}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Product Details',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.image_url ? (
            <img
              src={row.image_url}
              alt={row.name}
              className="w-10 h-10 rounded-xl object-cover bg-slate-800 border border-slate-700 shrink-0 shadow"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 shrink-0">
              <Package className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-white truncate max-w-[220px]">{row.name}</p>
            <p className="text-xs text-slate-400 truncate">{row.category?.name || 'Uncategorized'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'supplier',
      header: 'Supplier',
      render: (row) => (
        <span className="text-xs text-slate-300">{row.supplier?.name || '-'}</span>
      ),
    },
    {
      key: 'selling_price',
      header: 'Price / Cost',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-white text-xs">{formatCurrency(row.selling_price)}</p>
          <p className="text-[10px] text-slate-400">Cost: {formatCurrency(row.purchase_price)}</p>
        </div>
      ),
    },
    {
      key: 'stock',
      header: 'Stock / Min',
      sortable: true,
      align: 'center',
      render: (row) => {
        const isLow = row.stock <= row.min_stock;
        return (
          <div className="flex flex-col items-center">
            <span
              className={`font-mono font-bold text-xs ${
                row.stock === 0 ? 'text-rose-400' : isLow ? 'text-amber-400' : 'text-slate-100'
              }`}
            >
              {row.stock} <span className="text-slate-500 font-normal">/ {row.min_stock}</span>
            </span>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      align: 'center',
      render: (row) => <StatusBadge status={row.status} />,
    },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (row) => (
              <div className="flex items-center justify-end gap-1.5">
                <button
                  onClick={() => handleOpenEdit(row)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition"
                  title="Edit Product"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeletingProduct(row)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                  title="Delete Product"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
            Products Catalog
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage inventory SKUs, stock levels, storage image assets, and vendor allocations.
          </p>
        </div>

        {isAdmin && (
          <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
            Add New Product
          </Button>
        )}
      </div>

      {/* Filter and Search Toolbar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="w-full md:w-80">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search product code or name..."
          />
        </div>

        <div className="w-full md:w-48">
          <Select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            placeholder="All Categories"
            options={[
              { value: '', label: 'All Categories' },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        </div>

        <div className="w-full md:w-40">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            placeholder="All Status"
            options={[
              { value: '', label: 'All Status' },
              { value: 'in_stock', label: 'In Stock' },
              { value: 'low_stock', label: 'Low Stock' },
              { value: 'out_of_stock', label: 'Out of Stock' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {selectedIds.length > 0 && isAdmin && (
            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              onClick={() => setIsBulkDeleting(true)}
            >
              Delete ({selectedIds.length})
            </Button>
          )}

          <Button
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            onClick={() => {
              setSearch('');
              setCategoryId('');
              setStatus('');
              setSortBy('created_at');
              setSortOrder('desc');
              loadProducts(1);
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Product Data Table */}
      <DataTable
        columns={columns}
        data={products}
        isLoading={isLoading}
        selectedIds={selectedIds}
        onSelectRow={isAdmin ? handleSelectRow : null}
        onSelectAll={isAdmin ? handleSelectAll : null}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyTitle="No products in catalog"
        emptyDescription="No inventory records matched your search filters."
      />

      {/* Pagination */}
      <Pagination
        currentPage={meta.current_page}
        lastPage={meta.last_page}
        total={meta.total}
        perPage={meta.per_page}
        onPageChange={(page) => loadProducts(page)}
      />

      {/* Create / Edit Product Modal */}
      <Modal
        isOpen={isCreateOpen || !!editingProduct}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingProduct(null);
        }}
        title={editingProduct ? 'Edit Product SKU' : 'Create New Product'}
        subtitle="Upload product image to public storage and configure stock parameters"
      >
        <form onSubmit={handleSubmit(onSubmitProduct)} className="space-y-4">
          {/* Image Upload / Storage Field */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Product Image Asset (Storage / Public)
            </label>
            <div className="flex items-center gap-4">
              {imagePreview ? (
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-700 bg-slate-900 shrink-0">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-1 right-1 p-0.5 rounded-full bg-black/70 text-rose-400 hover:text-white transition"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-xl border border-dashed border-slate-700 bg-slate-900/60 flex items-center justify-center text-slate-500 shrink-0">
                  <ImageIcon className="w-6 h-6" />
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/webp,image/jpg,image/svg+xml"
                  className="hidden"
                  id="product-image-upload"
                />
                <label
                  htmlFor="product-image-upload"
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer transition"
                >
                  <Upload className="w-3.5 h-3.5 text-indigo-400" />
                  {imageFile ? 'Change Selected File' : 'Upload Image File'}
                </label>
                <p className="text-[11px] text-slate-500">
                  Saved directly into <code className="font-mono text-indigo-300">storage/app/public/products</code> (Max 2MB, JPG, PNG, WEBP).
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Product Code / SKU *"
              placeholder="SKU-1001"
              error={errors.product_code?.message}
              {...register('product_code', { required: 'SKU code is required' })}
            />
            <Input
              label="Product Name *"
              placeholder="e.g. MacBook Pro 16"
              error={errors.name?.message}
              {...register('name', { required: 'Product name is required' })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Category *"
              error={errors.category_id?.message}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
              {...register('category_id', { required: 'Category is required' })}
            />
            <Select
              label="Supplier"
              placeholder="Select supplier (optional)"
              options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
              {...register('supplier_id')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Purchase Price ($) *"
              type="number"
              step="0.01"
              placeholder="0.00"
              error={errors.purchase_price?.message}
              {...register('purchase_price', { required: 'Purchase price is required' })}
            />
            <Input
              label="Selling Price ($) *"
              type="number"
              step="0.01"
              placeholder="0.00"
              error={errors.selling_price?.message}
              {...register('selling_price', { required: 'Selling price is required' })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Initial Stock Units *"
              type="number"
              placeholder="0"
              error={errors.stock?.message}
              {...register('stock', { required: 'Stock is required' })}
            />
            <Input
              label="Minimum Stock Warning Threshold *"
              type="number"
              placeholder="5"
              error={errors.min_stock?.message}
              {...register('min_stock', { required: 'Min stock is required' })}
            />
          </div>

          <Input
            label="Description / Specifications"
            placeholder="Technical details, model variation, or warranty terms"
            {...register('description')}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                setEditingProduct(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Product Confirmation */}
      <ConfirmationDialog
        isOpen={!!deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message={`Are you sure you want to delete '${deletingProduct?.name}' (${deletingProduct?.product_code})? This will also remove the image from public storage.`}
        isLoading={isSubmitting}
      />

      {/* Bulk Delete Confirmation */}
      <ConfirmationDialog
        isOpen={isBulkDeleting}
        onClose={() => setIsBulkDeleting(false)}
        onConfirm={handleBulkDelete}
        title="Bulk Delete Products"
        message={`Are you sure you want to permanently delete ${selectedIds.length} selected products and their image assets?`}
        isLoading={isSubmitting}
      />
    </div>
  );
}
