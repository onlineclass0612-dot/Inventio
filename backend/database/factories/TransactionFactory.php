<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Transaction>
 */
class TransactionFactory extends Factory
{
    protected $model = Transaction::class;

    public function definition(): array
    {
        $type = fake()->randomElement(['IN', 'OUT']);
        $qty = fake()->numberBetween(5, 30);
        $prev = fake()->numberBetween(20, 80);
        $curr = $type === 'IN' ? ($prev + $qty) : max(0, $prev - $qty);
        $date = fake()->dateTimeBetween('-30 days', 'now');

        return [
            'reference_no' => ($type === 'IN' ? 'IN-' : 'OUT-') . fake()->numerify('2026####-##'),
            'type' => $type,
            'product_id' => Product::factory(),
            'user_id' => User::factory(),
            'quantity' => $type === 'IN' ? $qty : -$qty,
            'previous_stock' => $prev,
            'current_stock' => $curr,
            'notes' => fake()->sentence(),
            'transaction_date' => $date,
            'created_at' => $date,
            'updated_at' => $date,
        ];
    }

    public function inbound(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'IN',
        ]);
    }

    public function outbound(): static
    {
        return $this->state(fn (array $attributes) => [
            'type' => 'OUT',
        ]);
    }
}
