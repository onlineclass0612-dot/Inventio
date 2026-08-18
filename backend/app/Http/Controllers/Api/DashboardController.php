<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TransactionResource;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(
        protected DashboardService $dashboardService
    ) {}

    /**
     * Get aggregate KPI stat metrics.
     */
    public function stats(): JsonResponse
    {
        $stats = $this->dashboardService->getStats();
        return $this->successResponse($stats, 'Dashboard statistics retrieved');
    }

    /**
     * Get analytics chart datasets.
     */
    public function charts(): JsonResponse
    {
        $chartData = $this->dashboardService->getChartData();
        return $this->successResponse($chartData, 'Dashboard chart datasets retrieved');
    }

    /**
     * Get recent transaction activity stream.
     */
    public function recentActivity(Request $request): JsonResponse
    {
        $limit = (int) $request->input('limit', 10);
        $activities = $this->dashboardService->getRecentActivity($limit);
        return $this->successResponse(TransactionResource::collection($activities), 'Recent activities retrieved');
    }
}
