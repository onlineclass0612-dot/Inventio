<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Supplier\StoreSupplierRequest;
use App\Http\Requests\Supplier\UpdateSupplierRequest;
use App\Http\Resources\SupplierResource;
use App\Repositories\Contracts\SupplierRepositoryInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    public function __construct(
        protected SupplierRepositoryInterface $supplierRepository
    ) {}

    /**
     * Display a paginated listing of suppliers.
     */
    public function index(Request $request): JsonResponse
    {
        if ($request->boolean('all')) {
            $suppliers = $this->supplierRepository->all();
            return $this->successResponse(SupplierResource::collection($suppliers), 'Suppliers retrieved');
        }

        $filters = $request->only(['search', 'sort_by', 'sort_order']);
        $perPage = (int) $request->input('per_page', 10);
        $paginated = $this->supplierRepository->paginate($filters, $perPage);

        return $this->successResponse(
            SupplierResource::collection($paginated->items()),
            'Suppliers retrieved successfully',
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
     * Store a newly created supplier.
     */
    public function store(StoreSupplierRequest $request): JsonResponse
    {
        $supplier = $this->supplierRepository->create($request->validated());
        return $this->successResponse(new SupplierResource($supplier), 'Supplier created successfully', 201);
    }

    /**
     * Display the specified supplier.
     */
    public function show(int $id): JsonResponse
    {
        $supplier = $this->supplierRepository->findById($id);

        if (!$supplier) {
            return $this->errorResponse('Supplier not found', 404);
        }

        return $this->successResponse(new SupplierResource($supplier), 'Supplier retrieved successfully');
    }

    /**
     * Update the specified supplier.
     */
    public function update(UpdateSupplierRequest $request, int $id): JsonResponse
    {
        $supplier = $this->supplierRepository->findById($id);

        if (!$supplier) {
            return $this->errorResponse('Supplier not found', 404);
        }

        $updatedSupplier = $this->supplierRepository->update($supplier, $request->validated());
        return $this->successResponse(new SupplierResource($updatedSupplier), 'Supplier updated successfully');
    }

    /**
     * Remove the specified supplier.
     */
    public function destroy(int $id): JsonResponse
    {
        $supplier = $this->supplierRepository->findById($id);

        if (!$supplier) {
            return $this->errorResponse('Supplier not found', 404);
        }

        $this->supplierRepository->delete($supplier);
        return $this->successResponse(null, 'Supplier deleted successfully');
    }
}
