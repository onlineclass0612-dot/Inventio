<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\IncomingGoodController;
use App\Http\Controllers\Api\OutgoingGoodController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SupplierController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - Inventio Enterprise Inventory Management
|--------------------------------------------------------------------------
*/

// Public Authentication
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
});

// Protected Application Routes
Route::middleware('auth:sanctum')->group(function () {
    
    // Auth & Profile
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
    });

    // Dashboard Analytics
    Route::prefix('dashboard')->group(function () {
        Route::get('/stats', [DashboardController::class, 'stats']);
        Route::get('/charts', [DashboardController::class, 'charts']);
        Route::get('/recent-activity', [DashboardController::class, 'recentActivity']);
    });

    // Products (Read accessible to all authenticated roles)
    Route::get('/products/low-stock', [ProductController::class, 'lowStock']);
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{id}', [ProductController::class, 'show']);

    // Categories (Read accessible to all authenticated roles)
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{id}', [CategoryController::class, 'show']);

    // Suppliers (Read accessible to all authenticated roles)
    Route::get('/suppliers', [SupplierController::class, 'index']);
    Route::get('/suppliers/{id}', [SupplierController::class, 'show']);

    // Inbound Goods — Read & Create accessible to all authenticated roles
    Route::get('/incoming-goods', [IncomingGoodController::class, 'index']);
    Route::post('/incoming-goods', [IncomingGoodController::class, 'store']);
    Route::get('/incoming-goods/{id}', [IncomingGoodController::class, 'show']);

    // Outbound Goods — Read & Create accessible to all authenticated roles
    Route::get('/outgoing-goods', [OutgoingGoodController::class, 'index']);
    Route::post('/outgoing-goods', [OutgoingGoodController::class, 'store']);
    Route::get('/outgoing-goods/{id}', [OutgoingGoodController::class, 'show']);

    // Transactions & Audit Ledger
    Route::get('/transactions/export/csv', [TransactionController::class, 'exportCsv']);
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::get('/transactions/{id}', [TransactionController::class, 'show']);

    // ==========================================
    // Administrator Protected Routes (RBAC)
    // ==========================================
    Route::middleware('admin')->group(function () {
        
        // Product Management (Write/Delete)
        Route::post('/products/bulk-delete', [ProductController::class, 'bulkDelete']);
        Route::post('/products', [ProductController::class, 'store']);
        Route::put('/products/{id}', [ProductController::class, 'update']);
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);

        // Master Data Management (Write/Delete)
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{id}', [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

        Route::post('/suppliers', [SupplierController::class, 'store']);
        Route::put('/suppliers/{id}', [SupplierController::class, 'update']);
        Route::delete('/suppliers/{id}', [SupplierController::class, 'destroy']);

        // Inbound/Outbound Void & Deletion (Admin only — audit safety)
        Route::post('/incoming-goods/{id}/void', [IncomingGoodController::class, 'void']);
        Route::delete('/incoming-goods/{id}', [IncomingGoodController::class, 'destroy']);
        Route::post('/outgoing-goods/{id}/void', [OutgoingGoodController::class, 'void']);
        Route::delete('/outgoing-goods/{id}', [OutgoingGoodController::class, 'destroy']);

        // User Management (Full CRUD)
        Route::apiResource('users', UserController::class);
    });
});
