<?php

namespace App\Services;

use App\Models\IncomingGood;
use App\Models\OutgoingGood;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class InventoryService
{
    /**
     * Process incoming goods (restock) with atomic transaction logging and status recalculation.
     */
    public function receiveIncomingGoods(array $data, User $user): IncomingGood
    {
        return DB::transaction(function () use ($data, $user) {
            /** @var Product $product */
            $product = Product::lockForUpdate()->findOrFail($data['product_id']);

            $quantity = (int) $data['quantity'];
            $previousStock = (int) $product->stock;
            $newStock = $previousStock + $quantity;

            // Generate reference number if missing
            $referenceNo = $data['reference_no'] ?? ('IN-' . Carbon::now()->format('Ymd') . '-' . strtoupper(Str::random(4)));

            // 1. Create Incoming Goods record
            $incomingGood = IncomingGood::create([
                'reference_no' => $referenceNo,
                'product_id' => $product->id,
                'supplier_id' => $data['supplier_id'] ?? $product->supplier_id,
                'user_id' => $user->id,
                'quantity' => $quantity,
                'unit_cost' => $data['unit_cost'] ?? $product->purchase_price,
                'incoming_date' => $data['incoming_date'] ?? Carbon::today()->toDateString(),
                'notes' => $data['notes'] ?? null,
            ]);

            // 2. Atomically update product stock and status
            $product->stock = $newStock;
            $product->recalculateStatus();
            $product->save();

            // 3. Create immutable audit transaction log
            Transaction::create([
                'reference_no' => $referenceNo,
                'type' => 'IN',
                'product_id' => $product->id,
                'user_id' => $user->id,
                'quantity' => $quantity,
                'previous_stock' => $previousStock,
                'current_stock' => $newStock,
                'notes' => $data['notes'] ?? "Stock received via {$referenceNo}",
                'transaction_date' => Carbon::now(),
            ]);

            return $incomingGood->load(['product.category', 'supplier', 'user']);
        });
    }

    /**
     * Process outgoing goods (dispatch) with strict stock guard, atomic deduction, and transaction logging.
     */
    public function dispatchOutgoingGoods(array $data, User $user): OutgoingGood
    {
        return DB::transaction(function () use ($data, $user) {
            /** @var Product $product */
            $product = Product::lockForUpdate()->findOrFail($data['product_id']);

            $quantity = (int) $data['quantity'];
            $previousStock = (int) $product->stock;

            // Strict Stock Verification with DB Lock
            if ($previousStock < $quantity) {
                throw ValidationException::withMessages([
                    'quantity' => ["Insufficient stock for '{$product->name}'. Available: {$previousStock}, Requested: {$quantity}"],
                ]);
            }

            $newStock = $previousStock - $quantity;

            // Generate reference number if missing
            $referenceNo = $data['reference_no'] ?? ('OUT-' . Carbon::now()->format('Ymd') . '-' . strtoupper(Str::random(4)));

            // 1. Create Outgoing Goods record
            $outgoingGood = OutgoingGood::create([
                'reference_no' => $referenceNo,
                'product_id' => $product->id,
                'user_id' => $user->id,
                'quantity' => $quantity,
                'unit_price' => $data['unit_price'] ?? $product->selling_price,
                'recipient' => $data['recipient'] ?? null,
                'outgoing_date' => $data['outgoing_date'] ?? Carbon::today()->toDateString(),
                'notes' => $data['notes'] ?? null,
            ]);

            // 2. Atomically update product stock and status
            $product->stock = $newStock;
            $product->recalculateStatus();
            $product->save();

            // 3. Create immutable audit transaction log
            Transaction::create([
                'reference_no' => $referenceNo,
                'type' => 'OUT',
                'product_id' => $product->id,
                'user_id' => $user->id,
                'quantity' => -$quantity,
                'previous_stock' => $previousStock,
                'current_stock' => $newStock,
                'notes' => $data['notes'] ?? "Stock dispatched via {$referenceNo} to " . ($data['recipient'] ?? 'customer'),
                'transaction_date' => Carbon::now(),
            ]);

            return $outgoingGood->load(['product.category', 'user']);
        });
    }

    /**
     * Void an incoming goods record — reverses the stock addition and logs a compensating VOID_IN transaction.
     * The original record is preserved for full audit trail compliance.
     */
    public function voidIncomingGoods(IncomingGood $incomingGood, User $user, string $reason): IncomingGood
    {
        if ($incomingGood->is_voided) {
            throw ValidationException::withMessages([
                'void' => ['This incoming goods record has already been voided.'],
            ]);
        }

        return DB::transaction(function () use ($incomingGood, $user, $reason) {
            /** @var Product $product */
            $product = Product::lockForUpdate()->findOrFail($incomingGood->product_id);

            $quantity = (int) $incomingGood->quantity;
            $previousStock = (int) $product->stock;

            // Guard: Cannot void if stock would go negative (units may have already been dispatched)
            if ($previousStock < $quantity) {
                throw ValidationException::withMessages([
                    'void' => [
                        "Cannot void this receipt. Only {$previousStock} unit(s) remain in stock, but this receipt was for {$quantity} unit(s). " .
                        "Some stock from this receipt may have already been dispatched.",
                    ],
                ]);
            }

            $newStock = $previousStock - $quantity;
            $voidRefNo = 'VOID-IN-' . $incomingGood->id . '-' . Carbon::now()->format('Ymd');

            // 1. Mark the original incoming record as voided
            $incomingGood->update([
                'is_voided' => true,
                'voided_at' => Carbon::now(),
                'voided_by' => $user->id,
                'void_reason' => $reason,
            ]);

            // 2. Reverse the stock atomically
            $product->stock = $newStock;
            $product->recalculateStatus();
            $product->save();

            // 3. Log a compensating VOID transaction for audit trail integrity
            Transaction::create([
                'reference_no' => $voidRefNo,
                'type' => 'OUT',
                'product_id' => $product->id,
                'user_id' => $user->id,
                'quantity' => -$quantity,
                'previous_stock' => $previousStock,
                'current_stock' => $newStock,
                'notes' => "VOID reversal of incoming receipt #{$incomingGood->reference_no}. Reason: {$reason}",
                'transaction_date' => Carbon::now(),
            ]);

            return $incomingGood->load(['product.category', 'supplier', 'user', 'voidedBy']);
        });
    }

    /**
     * Void an outgoing goods record — reverses the stock deduction and logs a compensating VOID_OUT transaction.
     * The original record is preserved for full audit trail compliance.
     */
    public function voidOutgoingGoods(OutgoingGood $outgoingGood, User $user, string $reason): OutgoingGood
    {
        if ($outgoingGood->is_voided) {
            throw ValidationException::withMessages([
                'void' => ['This outgoing goods record has already been voided.'],
            ]);
        }

        return DB::transaction(function () use ($outgoingGood, $user, $reason) {
            /** @var Product $product */
            $product = Product::lockForUpdate()->findOrFail($outgoingGood->product_id);

            $quantity = (int) $outgoingGood->quantity;
            $previousStock = (int) $product->stock;
            $newStock = $previousStock + $quantity;

            $voidRefNo = 'VOID-OUT-' . $outgoingGood->id . '-' . Carbon::now()->format('Ymd');

            // 1. Mark the original outgoing record as voided
            $outgoingGood->update([
                'is_voided' => true,
                'voided_at' => Carbon::now(),
                'voided_by' => $user->id,
                'void_reason' => $reason,
            ]);

            // 2. Restore the stock atomically (return items back to warehouse)
            $product->stock = $newStock;
            $product->recalculateStatus();
            $product->save();

            // 3. Log a compensating VOID transaction for audit trail integrity
            Transaction::create([
                'reference_no' => $voidRefNo,
                'type' => 'IN',
                'product_id' => $product->id,
                'user_id' => $user->id,
                'quantity' => $quantity,
                'previous_stock' => $previousStock,
                'current_stock' => $newStock,
                'notes' => "VOID reversal of outgoing dispatch #{$outgoingGood->reference_no}. Reason: {$reason}",
                'transaction_date' => Carbon::now(),
            ]);

            return $outgoingGood->load(['product.category', 'user', 'voidedBy']);
        });
    }
}
