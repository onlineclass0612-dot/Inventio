<?php

namespace App\Repositories\Contracts;

use App\Models\Transaction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface TransactionRepositoryInterface
{
    public function paginate(array $filters = [], int $perPage = 10): LengthAwarePaginator;
    public function all(array $filters = []): Collection;
    public function findById(int $id): ?Transaction;
    public function create(array $data): Transaction;
    public function getRecentActivity(int $limit = 10): Collection;
    public function getMonthlyStats(): array;
    public function countMonthly(): int;
}
