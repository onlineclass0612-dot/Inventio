<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\IncomingGood\StoreIncomingGoodRequest;
use App\Http\Resources\IncomingGoodResource;
use App\Repositories\Contracts\IncomingGoodRepositoryInterface;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IncomingGoodController extends Controller
{
    public function __construct(
        protected IncomingGoodRepositoryInterface $incomingRepository,
        protected InventoryService $inventoryService
    ) {}

    /**
     * Display a listing of incoming shipments.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'product_id', 'supplier_id', 'start_date', 'end_date', 'sort_by', 'sort_order', 'show_voided']);
        $perPage = (int) $request->input('per_page', 10);

        $paginated = $this->incomingRepository->paginate($filters, $perPage);

        return $this->successResponse(
            IncomingGoodResource::collection($paginated->items()),
            'Incoming goods retrieved successfully',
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
     * Store incoming stock receipt and automatically increment on-hand inventory.
     */
    public function store(StoreIncomingGoodRequest $request): JsonResponse
    {
        $incomingGood = $this->inventoryService->receiveIncomingGoods(
            $request->validated(),
            $request->user()
        );

        return $this->successResponse(
            new IncomingGoodResource($incomingGood),
            "Received {$incomingGood->quantity} units of '{$incomingGood->product->name}' successfully into inventory",
            201
        );
    }

    /**
     * Display the specified incoming receipt.
     */
    public function show(int $id): JsonResponse
    {
        $incomingGood = $this->incomingRepository->findById($id);

        if (!$incomingGood) {
            return $this->errorResponse('Incoming goods record not found', 404);
        }

        return $this->successResponse(new IncomingGoodResource($incomingGood), 'Incoming goods record retrieved');
    }

    /**
     * Void (reverse) an incoming goods entry.
     * Atomically deducts restored stock and appends a VOID compensating transaction.
     */
    public function void(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'void_reason' => ['required', 'string', 'min:5', 'max:500'],
        ]);

        $incomingGood = $this->incomingRepository->findById($id);

        if (!$incomingGood) {
            return $this->errorResponse('Incoming goods record not found', 404);
        }

        $voided = $this->inventoryService->voidIncomingGoods(
            $incomingGood,
            $request->user(),
            $request->input('void_reason')
        );

        return $this->successResponse(
            new IncomingGoodResource($voided),
            "Incoming receipt #{$voided->reference_no} has been voided. Stock for '{$voided->product->name}' restored by {$voided->quantity} unit(s)."
        );
    }

    /**
     * Delete an incoming good entry (Admin only).
     */
    public function destroy(int $id): JsonResponse
    {
        $incomingGood = $this->incomingRepository->findById($id);

        if (!$incomingGood) {
            return $this->errorResponse('Incoming goods record not found', 404);
        }

        $this->incomingRepository->delete($incomingGood);
        return $this->successResponse(null, 'Incoming goods record deleted successfully');
    }
}
