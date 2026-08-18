<?php

namespace Database\Factories;

use App\Models\IncomingGood;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<IncomingGood>
 */
class IncomingGoodFactory extends Factory
{
    protected $model = IncomingGood::class;

    public function definition(): array
    {
        $date = fake()->dateTimeBetween('-30 days', 'now');

        return [
            'reference_no' => 'IN-' . fake()->unique()->numerify('2026####-##'),
            'product_id' => Product::factory(),
            'supplier_id' => Supplier::factory(),
            'user_id' => User::factory(),
            'quantity' => fake()->numberBetween(10, 60),
            'unit_cost' => fake()->randomFloat(2, 50, 1000),
            'incoming_date' => $date->format('Y-m-d'),
            'notes' => fake()->sentence(),
            'created_at' => $date,
            'updated_at' => $date,
        ];
    }
}
