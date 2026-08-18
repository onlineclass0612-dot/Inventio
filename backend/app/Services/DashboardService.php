<?php

namespace App\Services;

use App\Models\Category;
use App\Models\IncomingGood;
use App\Models\OutgoingGood;
use App\Models\Product;
use App\Models\Transaction;
use App\Repositories\Contracts\IncomingGoodRepositoryInterface;
use App\Repositories\Contracts\OutgoingGoodRepositoryInterface;
use App\Repositories\Contracts\ProductRepositoryInterface;
use App\Repositories\Contracts\TransactionRepositoryInterface;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    public function __construct(
        protected ProductRepositoryInterface $productRepository,
        protected IncomingGoodRepositoryInterface $incomingRepository,
        protected OutgoingGoodRepositoryInterface $outgoingRepository,
        protected TransactionRepositoryInterface $transactionRepository
    ) {}

    /**
     * Get aggregate KPI statistics for dashboard stat cards.
     */
    public function getStats(): array
    {
        $totalProducts = $this->productRepository->count();
        $lowStockCount = $this->productRepository->countLowStock();
        $incomingToday = $this->incomingRepository->countToday();
        $outgoingToday = $this->outgoingRepository->countToday();
        $monthlyTxCount = $this->transactionRepository->countMonthly();

        // Calculate total inventory valuation
        $totalValuation = (float) Product::select(DB::raw('SUM(stock * purchase_price) as total_val'))->value('total_val') ?? 0.0;
        $totalStockUnits = (int) Product::sum('stock');

        return [
            'total_products' => $totalProducts,
            'low_stock_count' => $lowStockCount,
            'incoming_today' => $incomingToday,
            'outgoing_today' => $outgoingToday,
            'monthly_transactions_count' => $monthlyTxCount,
            'total_inventory_value' => round($totalValuation, 2),
            'total_stock_units' => $totalStockUnits,
        ];
    }

    /**
     * Get aggregated multi-series chart data for Recharts visualizations.
     */
    public function getChartData(): array
    {
        // 1. Time-series daily stock movement (last 14 days)
        $days = 14;
        $startDate = Carbon::now()->subDays($days - 1)->startOfDay();
        
        $dailyData = [];
        for ($i = 0; $i < $days; $i++) {
            $currentDate = $startDate->copy()->addDays($i);
            $dateStr = $currentDate->format('Y-m-d');
            $label = $currentDate->format('M d');

            $inQty = (int) Transaction::where('type', 'IN')
                ->whereDate('transaction_date', $dateStr)
                ->sum('quantity');

            $outQty = (int) Transaction::where('type', 'OUT')
                ->whereDate('transaction_date', $dateStr)
                ->sum(DB::raw('ABS(quantity)'));

            $dailyData[] = [
                'date' => $dateStr,
                'label' => $label,
                'incoming' => $inQty,
                'outgoing' => $outQty,
            ];
        }

        // 2. Monthly In vs Out comparison (last 6 months)
        $monthlyData = [];
        for ($m = 5; $m >= 0; $m--) {
            $monthDate = Carbon::now()->subMonths($m);
            $monthNum = $monthDate->month;
            $yearNum = $monthDate->year;
            $monthLabel = $monthDate->format('M Y');

            $inMonth = (int) Transaction::where('type', 'IN')
                ->whereMonth('transaction_date', $monthNum)
                ->whereYear('transaction_date', $yearNum)
                ->sum('quantity');

            $outMonth = (int) Transaction::where('type', 'OUT')
                ->whereMonth('transaction_date', $monthNum)
                ->whereYear('transaction_date', $yearNum)
                ->sum(DB::raw('ABS(quantity)'));

            $monthlyData[] = [
                'month' => $monthLabel,
                'incoming' => $inMonth,
                'outgoing' => $outMonth,
            ];
        }

        // 3. Category distribution for Donut Chart
        $categories = Category::withCount('products')
            ->with(['products' => function ($q) {
                $q->select('id', 'category_id', 'stock', 'purchase_price');
            }])
            ->get();

        $categoryDistribution = $categories->map(function ($cat) {
            $totalUnits = $cat->products->sum('stock');
            $totalValue = $cat->products->sum(function ($p) {
                return $p->stock * $p->purchase_price;
            });

            return [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'products_count' => $cat->products_count,
                'total_stock' => (int) $totalUnits,
                'total_value' => round((float) $totalValue, 2),
            ];
        })->values();

        return [
            'daily_movement' => $dailyData,
            'monthly_comparison' => $monthlyData,
            'category_distribution' => $categoryDistribution,
        ];
    }

    /**
     * Get recent transaction activities.
     */
    public function getRecentActivity(int $limit = 10)
    {
        return $this->transactionRepository->getRecentActivity($limit);
    }
}
