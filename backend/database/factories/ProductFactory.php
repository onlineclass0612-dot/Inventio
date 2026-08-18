<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $purchasePrice = fake()->randomFloat(2, 20, 1500);
        $sellingPrice = round($purchasePrice * fake()->randomFloat(2, 1.2, 1.6), 2);
        $minStock = fake()->numberBetween(5, 15);
        $stock = fake()->numberBetween(10, 80);

        return [
            'product_code' => 'SKU-' . strtoupper(fake()->unique()->bothify('???-####')),
            'name' => fake()->words(3, true),
            'category_id' => Category::factory(),
            'supplier_id' => Supplier::factory(),
            'purchase_price' => $purchasePrice,
            'selling_price' => $sellingPrice,
            'stock' => $stock,
            'min_stock' => $minStock,
            'status' => 'in_stock',
            'description' => fake()->paragraph(2),
            'image_url' => 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=500&auto=format&fit=crop&q=60',
        ];
    }

    public function inStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'stock' => fake()->numberBetween(20, 100),
            'min_stock' => 10,
            'status' => 'in_stock',
        ]);
    }

    public function lowStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'stock' => fake()->numberBetween(1, 5),
            'min_stock' => 10,
            'status' => 'low_stock',
        ]);
    }

    public function outOfStock(): static
    {
        return $this->state(fn (array $attributes) => [
            'stock' => 0,
            'min_stock' => 10,
            'status' => 'out_of_stock',
        ]);
    }
}
