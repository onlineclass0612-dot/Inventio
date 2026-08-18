<?php

namespace App\Repositories\Contracts;

use App\Models\IncomingGood;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface IncomingGoodRepositoryInterface
{
    public function paginate(array $filters = [], int $perPage = 10): LengthAwarePaginator;
    public function all(): Collection;
    public function findById(int $id): ?IncomingGood;
    public function create(array $data): IncomingGood;
    public function delete(IncomingGood $incomingGood): bool;
    public function countToday(): int;
    public function countMonthly(): int;
}
