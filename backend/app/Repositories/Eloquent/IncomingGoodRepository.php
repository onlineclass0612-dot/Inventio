<?php

namespace App\Repositories\Eloquent;

use App\Models\IncomingGood;
use App\Repositories\Contracts\IncomingGoodRepositoryInterface;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class IncomingGoodRepository implements IncomingGoodRepositoryInterface
{
    public function paginate(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = IncomingGood::with(['product.category', 'supplier', 'user']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('reference_no', 'like', "%{$search}%")
                  ->orWhereHas('product', function ($pq) use ($search) {
                      $pq->where('name', 'like', "%{$search}%")
                         ->orWhere('product_code', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['product_id'])) {
            $query->where('product_id', $filters['product_id']);
        }

        if (!empty($filters['supplier_id'])) {
            $query->where('supplier_id', $filters['supplier_id']);
        }

        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            $query->whereBetween('incoming_date', [$filters['start_date'], $filters['end_date']]);
        }

        $sortBy = $filters['sort_by'] ?? 'incoming_date';
        $sortOrder = strtolower($filters['sort_order'] ?? 'desc') === 'asc' ? 'asc' : 'desc';
        $allowedSorts = ['id', 'reference_no', 'quantity', 'unit_cost', 'total_cost', 'incoming_date', 'created_at'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortOrder);
        } else {
            $query->latest('incoming_date')->latest('id');
        }

        return $query->paginate($perPage);
    }

    public function all(): Collection
    {
        return IncomingGood::with(['product', 'supplier', 'user'])->latest('incoming_date')->get();
    }

    public function findById(int $id): ?IncomingGood
    {
        return IncomingGood::with(['product', 'supplier', 'user'])->find($id);
    }

    public function create(array $data): IncomingGood
    {
        return IncomingGood::create($data)->load(['product', 'supplier', 'user']);
    }

    public function delete(IncomingGood $incomingGood): bool
    {
        return $incomingGood->delete();
    }

    public function countToday(): int
    {
        return IncomingGood::whereDate('incoming_date', Carbon::today())->sum('quantity');
    }

    public function countMonthly(): int
    {
        return IncomingGood::whereMonth('incoming_date', Carbon::now()->month)
            ->whereYear('incoming_date', Carbon::now()->year)
            ->sum('quantity');
    }
}
