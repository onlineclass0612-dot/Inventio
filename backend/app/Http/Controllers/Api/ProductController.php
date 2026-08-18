<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\BulkDeleteProductRequest;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function __construct(
        protected ProductRepositoryInterface $productRepository
    ) {}

    /**
     * Display a paginated listing of products.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'category_id', 'supplier_id', 'status', 'sort_by', 'sort_order']);
        $perPage = (int) $request->input('per_page', 10);

        $paginated = $this->productRepository->paginate($filters, $perPage);

        return $this->successResponse(
            ProductResource::collection($paginated->items()),
            'Products retrieved successfully',
            200,
            [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ]
        );
    }

    /**
     * Store a newly created product in storage.
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('products', 'public');
            $data['image_url'] = $path;
        }

        $product = $this->productRepository->create($data);
        return $this->successResponse(new ProductResource($product), 'Product created successfully', 201);
    }

    /**
     * Display the specified product.
     */
    public function show(int $id): JsonResponse
    {
        $product = $this->productRepository->findById($id);

        if (!$product) {
            return $this->errorResponse('Product not found', 404);
        }

        return $this->successResponse(new ProductResource($product), 'Product retrieved successfully');
    }

    /**
     * Update the specified product in storage.
     */
    public function update(UpdateProductRequest $request, int $id): JsonResponse
    {
        $product = $this->productRepository->findById($id);

        if (!$product) {
            return $this->errorResponse('Product not found', 404);
        }

        $data = $request->validated();

        if ($request->hasFile('image')) {
            // Delete old uploaded image if it was stored locally
            if ($product->image_url && !str_starts_with($product->image_url, 'http') && Storage::disk('public')->exists($product->image_url)) {
                Storage::disk('public')->delete($product->image_url);
            }
            $path = $request->file('image')->store('products', 'public');
            $data['image_url'] = $path;
        }

        $updatedProduct = $this->productRepository->update($product, $data);
        return $this->successResponse(new ProductResource($updatedProduct), 'Product updated successfully');
    }

    /**
     * Remove the specified product from storage.
     */
    public function destroy(int $id): JsonResponse
    {
        $product = $this->productRepository->findById($id);

        if (!$product) {
            return $this->errorResponse('Product not found', 404);
        }

        // Clean up locally stored image if exists
        if ($product->image_url && !str_starts_with($product->image_url, 'http') && Storage::disk('public')->exists($product->image_url)) {
            Storage::disk('public')->delete($product->image_url);
        }

        $this->productRepository->delete($product);
        return $this->successResponse(null, 'Product deleted successfully');
    }

    /**
     * Bulk delete products by IDs.
     */
    public function bulkDelete(BulkDeleteProductRequest $request): JsonResponse
    {
        $products = \App\Models\Product::whereIn('id', $request->input('ids'))->get();
        foreach ($products as $prod) {
            if ($prod->image_url && !str_starts_with($prod->image_url, 'http') && Storage::disk('public')->exists($prod->image_url)) {
                Storage::disk('public')->delete($prod->image_url);
            }
        }

        $deletedCount = $this->productRepository->bulkDelete($request->input('ids'));
        return $this->successResponse(['deleted_count' => $deletedCount], "{$deletedCount} products deleted successfully");
    }

    /**
     * Get list of items currently at or below minimum stock threshold.
     */
    public function lowStock(): JsonResponse
    {
        $products = $this->productRepository->getLowStockProducts();
        return $this->successResponse(ProductResource::collection($products), 'Low stock products retrieved');
    }
}
