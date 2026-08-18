<?php

namespace App\Repositories\Eloquent;

use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class ProductRepository implements ProductRepositoryInterface
{
    public function paginate(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = Product::with(['category', 'supplier']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('product_code', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        if (!empty($filters['supplier_id'])) {
            $query->where('supplier_id', $filters['supplier_id']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $sortBy = $filters['sort_by'] ?? 'created_at';
        $sortOrder = $filters['sort_order'] ?? 'desc';
        $allowedSorts = ['id', 'product_code', 'name', 'purchase_price', 'selling_price', 'stock', 'status', 'created_at'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortOrder === 'asc' ? 'asc' : 'desc');
        } else {
            $query->latest();
        }

        return $query->paginate($perPage);
    }

    public function all(): Collection
    {
        return Product::with(['category', 'supplier'])->orderBy('name', 'asc')->get();
    }

    public function findById(int $id): ?Product
    {
        return Product::with(['category', 'supplier'])->find($id);
    }

    public function findByCode(string $code): ?Product
    {
        return Product::with(['category', 'supplier'])->where('product_code', $code)->first();
    }

    public function create(array $data): Product
    {
        $product = new Product($data);
        $product->recalculateStatus();
        $product->save();
        return $product->load(['category', 'supplier']);
    }

    public function update(Product $product, array $data): Product
    {
        $product->fill($data);
        $product->recalculateStatus();
        $product->save();
        return $product->load(['category', 'supplier']);
    }

    public function delete(Product $product): bool
    {
        return $product->delete();
    }

    public function bulkDelete(array $ids): int
    {
        return Product::whereIn('id', $ids)->delete();
    }

    public function getLowStockProducts(): Collection
    {
        return Product::with(['category', 'supplier'])
            ->whereColumn('stock', '<=', 'min_stock')
            ->orderBy('stock', 'asc')
            ->get();
    }

    public function count(): int
    {
        return Product::count();
    }

    public function countLowStock(): int
    {
        return Product::whereColumn('stock', '<=', 'min_stock')->count();
    }
}
