<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_code',
        'name',
        'category_id',
        'supplier_id',
        'purchase_price',
        'selling_price',
        'stock',
        'min_stock',
        'status',
        'description',
        'image_url',
    ];

    protected $casts = [
        'purchase_price' => 'decimal:2',
        'selling_price' => 'decimal:2',
        'stock' => 'integer',
        'min_stock' => 'integer',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function incomingGoods(): HasMany
    {
        return $this->hasMany(IncomingGood::class);
    }

    public function outgoingGoods(): HasMany
    {
        return $this->hasMany(OutgoingGood::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function recalculateStatus(): void
    {
        if ($this->stock <= 0) {
            $this->status = 'out_of_stock';
        } elseif ($this->stock <= $this->min_stock) {
            $this->status = 'low_stock';
        } else {
            $this->status = 'in_stock';
        }
    }
}
