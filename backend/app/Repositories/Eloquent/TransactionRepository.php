<?php

namespace App\Repositories\Eloquent;

use App\Models\Transaction;
use App\Repositories\Contracts\TransactionRepositoryInterface;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class TransactionRepository implements TransactionRepositoryInterface
{
    public function paginate(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $query = $this->buildFilteredQuery($filters);

        $sortBy = $filters['sort_by'] ?? 'transaction_date';
        $sortOrder = strtolower($filters['sort_order'] ?? 'desc') === 'asc' ? 'asc' : 'desc';
        $allowedSorts = ['id', 'reference_no', 'type', 'quantity', 'previous_stock', 'current_stock', 'transaction_date', 'created_at'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortOrder);
        } else {
            $query->latest('transaction_date')->latest('id');
        }

        return $query->paginate($perPage);
    }

    public function all(array $filters = []): Collection
    {
        $query = $this->buildFilteredQuery($filters);

        $sortBy = $filters['sort_by'] ?? 'transaction_date';
        $sortOrder = strtolower($filters['sort_order'] ?? 'desc') === 'asc' ? 'asc' : 'desc';
        $allowedSorts = ['id', 'reference_no', 'type', 'quantity', 'previous_stock', 'current_stock', 'transaction_date', 'created_at'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortOrder);
        } else {
            $query->latest('transaction_date')->latest('id');
        }

        return $query->get();
    }

    protected function buildFilteredQuery(array $filters)
    {
        $query = Transaction::with(['product.category', 'user']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('reference_no', 'like', "%{$search}%")
                  ->orWhere('notes', 'like', "%{$search}%")
                  ->orWhereHas('product', function ($pq) use ($search) {
                      $pq->where('name', 'like', "%{$search}%")
                         ->orWhere('product_code', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['type'])) {
            $query->where('type', strtoupper($filters['type']));
        }

        if (!empty($filters['product_id'])) {
            $query->where('product_id', $filters['product_id']);
        }

        if (!empty($filters['user_id'])) {
            $query->where('user_id', $filters['user_id']);
        }

        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            $query->whereBetween('transaction_date', [$filters['start_date'] . ' 00:00:00', $filters['end_date'] . ' 23:59:59']);
        }

        return $query;
    }

    public function findById(int $id): ?Transaction
    {
        return Transaction::with(['product.category', 'user'])->find($id);
    }

    public function create(array $data): Transaction
    {
        return Transaction::create($data)->load(['product.category', 'user']);
    }

    public function getRecentActivity(int $limit = 10): Collection
    {
        return Transaction::with(['product.category', 'user'])
            ->latest('transaction_date')
            ->latest('id')
            ->limit($limit)
            ->get();
    }

    public function getMonthlyStats(): array
    {
        $in = Transaction::where('type', 'IN')
            ->whereMonth('transaction_date', Carbon::now()->month)
            ->whereYear('transaction_date', Carbon::now()->year)
            ->sum('quantity');

        $out = Transaction::where('type', 'OUT')
            ->whereMonth('transaction_date', Carbon::now()->month)
            ->whereYear('transaction_date', Carbon::now()->year)
            ->sum(DB::raw('ABS(quantity)'));

        return [
            'in_count' => (int) $in,
            'out_count' => (int) $out,
            'total_volume' => (int) ($in + $out),
        ];
    }

    public function countMonthly(): int
    {
        return Transaction::whereMonth('transaction_date', Carbon::now()->month)
            ->whereYear('transaction_date', Carbon::now()->year)
            ->count();
    }
}
