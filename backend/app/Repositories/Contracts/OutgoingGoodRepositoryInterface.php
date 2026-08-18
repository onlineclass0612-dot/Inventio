<?php

namespace App\Repositories\Contracts;

use App\Models\OutgoingGood;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface OutgoingGoodRepositoryInterface
{
    public function paginate(array $filters = [], int $perPage = 10): LengthAwarePaginator;
    public function all(): Collection;
    public function findById(int $id): ?OutgoingGood;
    public function create(array $data): OutgoingGood;
    public function delete(OutgoingGood $outgoingGood): bool;
    public function countToday(): int;
    public function countMonthly(): int;
}
