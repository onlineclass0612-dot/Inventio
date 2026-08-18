<?php

namespace App\Repositories\Eloquent;

use App\Models\OutgoingGood;
use App\Repositories\Contracts\OutgoingGoodRepositoryInterface;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class OutgoingGoodRepository implements OutgoingGoodRepositoryInterface
{
    public function paginate(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = OutgoingGood::with(['product.category', 'user']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('reference_no', 'like', "%{$search}%")
                  ->orWhere('recipient', 'like', "%{$search}%")
                  ->orWhereHas('product', function ($pq) use ($search) {
                      $pq->where('name', 'like', "%{$search}%")
                         ->orWhere('product_code', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['product_id'])) {
            $query->where('product_id', $filters['product_id']);
        }

        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            $query->whereBetween('outgoing_date', [$filters['start_date'], $filters['end_date']]);
        }

        $sortBy = $filters['sort_by'] ?? 'outgoing_date';
        $sortOrder = strtolower($filters['sort_order'] ?? 'desc') === 'asc' ? 'asc' : 'desc';
        $allowedSorts = ['id', 'reference_no', 'quantity', 'unit_price', 'total_price', 'recipient', 'outgoing_date', 'created_at'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortOrder);
        } else {
            $query->latest('outgoing_date')->latest('id');
        }

        return $query->paginate($perPage);
    }

    public function all(): Collection
    {
        return OutgoingGood::with(['product', 'user'])->latest('outgoing_date')->get();
    }

    public function findById(int $id): ?OutgoingGood
    {
        return OutgoingGood::with(['product', 'user'])->find($id);
    }

    public function create(array $data): OutgoingGood
    {
        return OutgoingGood::create($data)->load(['product', 'user']);
    }

    public function delete(OutgoingGood $outgoingGood): bool
    {
        return $outgoingGood->delete();
    }

    public function countToday(): int
    {
        return OutgoingGood::whereDate('outgoing_date', Carbon::today())->sum('quantity');
    }

    public function countMonthly(): int
    {
        return OutgoingGood::whereMonth('outgoing_date', Carbon::now()->month)
            ->whereYear('outgoing_date', Carbon::now()->year)
            ->sum('quantity');
    }
}
