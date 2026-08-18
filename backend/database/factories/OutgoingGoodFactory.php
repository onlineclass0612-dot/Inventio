<?php

namespace Database\Factories;

use App\Models\OutgoingGood;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OutgoingGood>
 */
class OutgoingGoodFactory extends Factory
{
    protected $model = OutgoingGood::class;

    public function definition(): array
    {
        $date = fake()->dateTimeBetween('-30 days', 'now');

        return [
            'reference_no' => 'OUT-' . fake()->unique()->numerify('2026####-##'),
            'product_id' => Product::factory(),
            'user_id' => User::factory(),
            'quantity' => fake()->numberBetween(1, 20),
            'unit_price' => fake()->randomFloat(2, 60, 1500),
            'recipient' => fake()->company() . ' Department',
            'outgoing_date' => $date->format('Y-m-d'),
            'notes' => fake()->sentence(),
            'created_at' => $date,
            'updated_at' => $date,
        ];
    }
}
