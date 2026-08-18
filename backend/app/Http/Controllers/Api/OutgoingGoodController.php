<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\OutgoingGood\StoreOutgoingGoodRequest;
use App\Http\Resources\OutgoingGoodResource;
use App\Repositories\Contracts\OutgoingGoodRepositoryInterface;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OutgoingGoodController extends Controller
{
    public function __construct(
        protected OutgoingGoodRepositoryInterface $outgoingRepository,
        protected InventoryService $inventoryService
    ) {}

    /**
     * Display a listing of outgoing dispatches.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'product_id', 'start_date', 'end_date', 'sort_by', 'sort_order', 'show_voided']);
        $perPage = (int) $request->input('per_page', 10);

        $paginated = $this->outgoingRepository->paginate($filters, $perPage);

        return $this->successResponse(
            OutgoingGoodResource::collection($paginated->items()),
            'Outgoing goods retrieved successfully',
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
     * Store outgoing stock dispatch with real-time stock guard and automatic inventory deduction.
     */
    public function store(StoreOutgoingGoodRequest $request): JsonResponse
    {
        $outgoingGood = $this->inventoryService->dispatchOutgoingGoods(
            $request->validated(),
            $request->user()
        );

        return $this->successResponse(
            new OutgoingGoodResource($outgoingGood),
            "Dispatched {$outgoingGood->quantity} units of '{$outgoingGood->product->name}' successfully",
            201
        );
    }

    /**
     * Display the specified outgoing dispatch.
     */
    public function show(int $id): JsonResponse
    {
        $outgoingGood = $this->outgoingRepository->findById($id);

        if (!$outgoingGood) {
            return $this->errorResponse('Outgoing goods record not found', 404);
        }

        return $this->successResponse(new OutgoingGoodResource($outgoingGood), 'Outgoing goods record retrieved');
    }

    /**
     * Void (reverse) an outgoing goods dispatch.
     * Atomically restores stock and appends a VOID compensating transaction.
     */
    public function void(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'void_reason' => ['required', 'string', 'min:5', 'max:500'],
        ]);

        $outgoingGood = $this->outgoingRepository->findById($id);

        if (!$outgoingGood) {
            return $this->errorResponse('Outgoing goods record not found', 404);
        }

        $voided = $this->inventoryService->voidOutgoingGoods(
            $outgoingGood,
            $request->user(),
            $request->input('void_reason')
        );

        return $this->successResponse(
            new OutgoingGoodResource($voided),
            "Outgoing dispatch #{$voided->reference_no} has been voided. {$voided->quantity} unit(s) of '{$voided->product->name}' returned to warehouse stock."
        );
    }

    /**
     * Delete an outgoing good entry (Admin only).
     */
    public function destroy(int $id): JsonResponse
    {
        $outgoingGood = $this->outgoingRepository->findById($id);

        if (!$outgoingGood) {
            return $this->errorResponse('Outgoing goods record not found', 404);
        }

        $this->outgoingRepository->delete($outgoingGood);
        return $this->successResponse(null, 'Outgoing goods record deleted successfully');
    }
}
