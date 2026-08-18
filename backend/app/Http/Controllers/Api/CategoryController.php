<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Repositories\Contracts\CategoryRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function __construct(
        protected CategoryRepositoryInterface $categoryRepository
    ) {}

    /**
     * Display a paginated listing of categories.
     */
    public function index(Request $request): JsonResponse
    {
        if ($request->boolean('all')) {
            $categories = $this->categoryRepository->all();
            return $this->successResponse(CategoryResource::collection($categories), 'Categories retrieved');
        }

        $filters = $request->only(['search', 'sort_by', 'sort_order']);
        $perPage = (int) $request->input('per_page', 10);
        $paginated = $this->categoryRepository->paginate($filters, $perPage);

        return $this->successResponse(
            CategoryResource::collection($paginated->items()),
            'Categories retrieved successfully',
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
     * Store a newly created category.
     */
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = $this->categoryRepository->create($request->validated());
        return $this->successResponse(new CategoryResource($category), 'Category created successfully', 201);
    }

    /**
     * Display the specified category.
     */
    public function show(int $id): JsonResponse
    {
        $category = $this->categoryRepository->findById($id);

        if (!$category) {
            return $this->errorResponse('Category not found', 404);
        }

        return $this->successResponse(new CategoryResource($category), 'Category retrieved successfully');
    }

    /**
     * Update the specified category.
     */
    public function update(UpdateCategoryRequest $request, int $id): JsonResponse
    {
        $category = $this->categoryRepository->findById($id);

        if (!$category) {
            return $this->errorResponse('Category not found', 404);
        }

        $updatedCategory = $this->categoryRepository->update($category, $request->validated());
        return $this->successResponse(new CategoryResource($updatedCategory), 'Category updated successfully');
    }

    /**
     * Remove the specified category.
     */
    public function destroy(int $id): JsonResponse
    {
        $category = $this->categoryRepository->findById($id);

        if (!$category) {
            return $this->errorResponse('Category not found', 404);
        }

        if ($category->products()->count() > 0) {
            return $this->errorResponse('Cannot delete category with associated products. Reassign or delete products first.', 422);
        }

        $this->categoryRepository->delete($category);
        return $this->successResponse(null, 'Category deleted successfully');
    }
}
