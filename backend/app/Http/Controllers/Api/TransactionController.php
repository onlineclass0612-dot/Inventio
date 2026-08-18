<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TransactionResource;
use App\Repositories\Contracts\TransactionRepositoryInterface;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TransactionController extends Controller
{
    public function __construct(
        protected TransactionRepositoryInterface $transactionRepository
    ) {}

    /**
     * Display a listing of transaction audit logs with multi-parameter filtering.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'type', 'product_id', 'user_id', 'start_date', 'end_date', 'sort_by', 'sort_order']);
        $perPage = (int) $request->input('per_page', 10);

        $paginated = $this->transactionRepository->paginate($filters, $perPage);

        return $this->successResponse(
            TransactionResource::collection($paginated->items()),
            'Transactions retrieved successfully',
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
     * Display the specified transaction detail.
     */
    public function show(int $id): JsonResponse
    {
        $transaction = $this->transactionRepository->findById($id);

        if (!$transaction) {
            return $this->errorResponse('Transaction record not found', 404);
        }

        return $this->successResponse(new TransactionResource($transaction), 'Transaction retrieved successfully');
    }

    /**
     * Export filtered transactions as downloadable CSV spreadsheet.
     */
    public function exportCsv(Request $request): StreamedResponse
    {
        $filters = $request->only(['search', 'type', 'product_id', 'user_id', 'start_date', 'end_date', 'sort_by', 'sort_order']);
        $transactions = $this->transactionRepository->all($filters);

        $filename = 'inventory_transactions_' . Carbon::now()->format('Ymd_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        $callback = function () use ($transactions) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['ID', 'Reference #', 'Type', 'SKU', 'Product Name', 'Quantity', 'Previous Stock', 'Current Stock', 'Operator', 'Date', 'Notes']);

            foreach ($transactions as $tx) {
                fputcsv($file, [
                    $tx->id,
                    $tx->reference_no,
                    $tx->type,
                    $tx->product?->product_code ?? 'N/A',
                    $tx->product?->name ?? 'N/A',
                    $tx->quantity,
                    $tx->previous_stock,
                    $tx->current_stock,
                    $tx->user?->name ?? 'System',
                    $tx->transaction_date ? Carbon::parse($tx->transaction_date)->format('Y-m-d H:i:s') : '',
                    $tx->notes,
                ]);
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
