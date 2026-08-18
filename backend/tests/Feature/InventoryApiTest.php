<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InventoryApiTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $staff;
    protected Category $category;
    protected Supplier $supplier;
    protected Product $product;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create([
            'email' => 'admin@test.com',
            'password' => bcrypt('password123'),
        ]);

        $this->staff = User::factory()->staff()->create([
            'email' => 'staff@test.com',
            'password' => bcrypt('password123'),
        ]);

        $this->category = Category::factory()->create(['name' => 'Laptops', 'slug' => 'laptops']);
        $this->supplier = Supplier::factory()->create(['name' => 'Apple Supply']);

        $this->product = Product::factory()->create([
            'product_code' => 'SKU-TEST-01',
            'name' => 'MacBook Pro 16',
            'category_id' => $this->category->id,
            'supplier_id' => $this->supplier->id,
            'purchase_price' => 2000.00,
            'selling_price' => 2500.00,
            'stock' => 10,
            'min_stock' => 5,
            'status' => 'in_stock',
        ]);
    }

    /** Test Login and Token Generation */
    public function test_user_can_login_and_receive_token(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => 'admin@test.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'user' => ['id', 'name', 'email', 'role'],
                    'token',
                    'token_type',
                ],
            ]);
    }

    /** Test Fetching Dashboard Stats and Charts */
    public function test_authenticated_user_can_fetch_dashboard_stats_and_charts(): void
    {
        $responseStats = $this->actingAs($this->staff, 'sanctum')->getJson('/api/dashboard/stats');
        $responseStats->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => [
                    'total_products',
                    'low_stock_count',
                    'incoming_today',
                    'outgoing_today',
                    'monthly_transactions_count',
                    'total_inventory_value',
                ],
            ]);

        $responseCharts = $this->actingAs($this->staff, 'sanctum')->getJson('/api/dashboard/charts');
        $responseCharts->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => [
                    'daily_movement',
                    'monthly_comparison',
                    'category_distribution',
                ],
            ]);
    }

    /** Test Product Listing and Filtering */
    public function test_can_list_and_filter_products(): void
    {
        $response = $this->actingAs($this->staff, 'sanctum')->getJson('/api/products?search=MacBook');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data');
    }

    /** Test Inbound Stock Receipt and Atomic Stock Increment */
    public function test_incoming_goods_increments_stock_and_creates_transaction(): void
    {
        $initialStock = $this->product->stock;
        $receiveQty = 15;

        $response = $this->actingAs($this->staff, 'sanctum')->postJson('/api/incoming-goods', [
            'product_id' => $this->product->id,
            'supplier_id' => $this->supplier->id,
            'quantity' => $receiveQty,
            'unit_cost' => 2000.00,
            'incoming_date' => now()->toDateString(),
            'notes' => 'Shipment intake test',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);

        $this->product->refresh();
        $this->assertEquals($initialStock + $receiveQty, $this->product->stock);

        // Verify transaction creation
        $this->assertDatabaseHas('transactions', [
            'type' => 'IN',
            'product_id' => $this->product->id,
            'quantity' => $receiveQty,
            'current_stock' => $initialStock + $receiveQty,
        ]);
    }

    /** Test Outbound Dispatch with Stock Guard and Atomic Stock Decrement */
    public function test_outgoing_goods_decrements_stock_and_prevents_overdraw(): void
    {
        // 1. Test validation error when requesting more than stock (stock = 10, request = 20)
        $overdrawResponse = $this->actingAs($this->staff, 'sanctum')->postJson('/api/outgoing-goods', [
            'product_id' => $this->product->id,
            'quantity' => 20,
            'outgoing_date' => now()->toDateString(),
            'recipient' => 'Dev Dept',
        ]);

        $overdrawResponse->assertStatus(422)
            ->assertJsonValidationErrors(['quantity']);

        // 2. Test valid dispatch
        $dispatchQty = 4;
        $validResponse = $this->actingAs($this->staff, 'sanctum')->postJson('/api/outgoing-goods', [
            'product_id' => $this->product->id,
            'quantity' => $dispatchQty,
            'unit_price' => 2500.00,
            'outgoing_date' => now()->toDateString(),
            'recipient' => 'Design Dept',
            'notes' => 'Allocated to new hires',
        ]);

        $validResponse->assertStatus(201)
            ->assertJsonPath('success', true);

        $this->product->refresh();
        $this->assertEquals(6, $this->product->stock);

        // Verify transaction creation
        $this->assertDatabaseHas('transactions', [
            'type' => 'OUT',
            'product_id' => $this->product->id,
            'quantity' => -$dispatchQty,
            'current_stock' => 6,
        ]);
    }

    /** Test RBAC: Staff is blocked from Admin-only endpoints */
    public function test_staff_cannot_perform_admin_operations(): void
    {
        // Staff attempts to create product
        $response = $this->actingAs($this->staff, 'sanctum')->postJson('/api/products', [
            'product_code' => 'SKU-NEW-01',
            'name' => 'Dell Laptop',
            'category_id' => $this->category->id,
            'purchase_price' => 1000,
            'selling_price' => 1500,
            'stock' => 10,
            'min_stock' => 5,
        ]);

        $response->assertStatus(403)
            ->assertJsonPath('success', false);
    }

    /** Test Admin can perform master operations */
    public function test_admin_can_create_and_delete_products(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')->postJson('/api/products', [
            'product_code' => 'SKU-NEW-99',
            'name' => 'Ultra Keyboard',
            'category_id' => $this->category->id,
            'supplier_id' => $this->supplier->id,
            'purchase_price' => 100,
            'selling_price' => 150,
            'stock' => 20,
            'min_stock' => 5,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.product_code', 'SKU-NEW-99');

        $productId = $response->json('data.id');

        $deleteResponse = $this->actingAs($this->admin, 'sanctum')->deleteJson("/api/products/{$productId}");
        $deleteResponse->assertStatus(200)
            ->assertJsonPath('success', true);
    }
}
