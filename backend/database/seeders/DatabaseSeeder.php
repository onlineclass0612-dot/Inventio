<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\IncomingGood;
use App\Models\OutgoingGood;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\Sequence;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Core Demo Users using UserFactory
        $admin = User::factory()->admin()->create([
            'name' => 'Alex Rivera (Admin)',
            'email' => 'admin@inventio.com',
            'password' => Hash::make('password123'),
        ]);

        $staff = User::factory()->staff()->create([
            'name' => 'Jordan Lee (Staff)',
            'email' => 'staff@inventio.com',
            'password' => Hash::make('password123'),
        ]);

        // Additional staff accounts using factory
        User::factory()->count(2)->staff()->create();

        // 2. Seed Master Categories using CategoryFactory
        $categoriesData = [
            ['name' => 'Computing & Laptops', 'slug' => 'computing-laptops', 'description' => 'High-performance workstations, ultrabooks, and enterprise dev laptops'],
            ['name' => 'Displays & Visuals', 'slug' => 'displays-visuals', 'description' => 'Color-accurate 4K/5K IPS and OLED monitors for design & engineering'],
            ['name' => 'Peripherals & Inputs', 'slug' => 'peripherals-inputs', 'description' => 'Custom mechanical keyboards, high-precision mice, and docks'],
            ['name' => 'Networking & Servers', 'slug' => 'networking-servers', 'description' => 'Enterprise routers, rackmount servers, and managed PoE switches'],
            ['name' => 'Workspace & Ergonomics', 'slug' => 'workspace-ergonomics', 'description' => 'Ergonomic seating, motorized sit-stand desks, and monitor arms'],
            ['name' => 'Audio & Studio Gear', 'slug' => 'audio-studio-gear', 'description' => 'Noise-canceling headphones, dynamic microphones, and audio interfaces'],
        ];

        $categories = Category::factory()
            ->count(count($categoriesData))
            ->sequence(...$categoriesData)
            ->create();

        // 3. Seed Suppliers using SupplierFactory
        $suppliersData = [
            [
                'name' => 'Apple Enterprise Logistics',
                'contact_person' => 'Marcus Vance',
                'phone' => '+1 (408) 996-1010',
                'email' => 'marcus.v@apple-logistics.com',
                'address' => 'One Apple Park Way, Cupertino, CA 95014',
            ],
            [
                'name' => 'Dell Global Supply Direct',
                'contact_person' => 'Sarah Jenkins',
                'phone' => '+1 (800) 289-3355',
                'email' => 's.jenkins@dell-supply.com',
                'address' => '1 Dell Way, Round Rock, TX 78682',
            ],
            [
                'name' => 'Keychron Mechanical Hub',
                'contact_person' => 'Kenji Takahashi',
                'phone' => '+852 3905 1234',
                'email' => 'kenji@keychron-hub.com',
                'address' => 'Unit 1204, Cyberport 3, Hong Kong',
            ],
            [
                'name' => 'Herman Miller Commercial',
                'contact_person' => 'Elena Rostova',
                'phone' => '+1 (616) 654-3000',
                'email' => 'elena.r@hermanmiller-b2b.com',
                'address' => '855 East Main Ave, Zeeland, MI 49464',
            ],
            [
                'name' => 'Sony Pro AV & Audio',
                'contact_person' => 'Daiki Sato',
                'phone' => '+81 3 6748 2111',
                'email' => 'daiki.sato@sony-pro.jp',
                'address' => '1-7-1 Konan, Minato-ku, Tokyo 108-0075',
            ],
            [
                'name' => 'Ubiquiti Networks Distribution',
                'contact_person' => 'David Miller',
                'phone' => '+1 (646) 780-7958',
                'email' => 'd.miller@ubnt-supply.com',
                'address' => '685 Third Avenue, 27th Floor, New York, NY 10017',
            ],
        ];

        $suppliers = Supplier::factory()
            ->count(count($suppliersData))
            ->sequence(...$suppliersData)
            ->create();

        // 4. Seed Products using ProductFactory
        $curatedProducts = [
            [
                'product_code' => 'SKU-APP-M3MAX',
                'name' => 'MacBook Pro 16" M3 Max (36GB / 1TB SSD)',
                'category_id' => $categories->where('slug', 'computing-laptops')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Apple Enterprise Logistics')->first()->id,
                'purchase_price' => 2850.00,
                'selling_price' => 3499.00,
                'stock' => 38,
                'min_stock' => 10,
                'status' => 'in_stock',
                'description' => 'Flagship Apple Silicon developer laptop with 16-core CPU and 40-core GPU.',
                'image_url' => 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-DEL-32OLED',
                'name' => 'Dell UltraSharp 32" 4K QD-OLED Monitor',
                'category_id' => $categories->where('slug', 'displays-visuals')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Dell Global Supply Direct')->first()->id,
                'purchase_price' => 740.00,
                'selling_price' => 999.00,
                'stock' => 6,
                'min_stock' => 12,
                'status' => 'low_stock',
                'description' => 'Professional reference monitor with 99% DCI-P3 color gamut and Thunderbolt 4 hub.',
                'image_url' => 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-KEY-Q1PRO',
                'name' => 'Keychron Q1 Pro Wireless Custom Mechanical Keyboard',
                'category_id' => $categories->where('slug', 'peripherals-inputs')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Keychron Mechanical Hub')->first()->id,
                'purchase_price' => 135.00,
                'selling_price' => 199.00,
                'stock' => 45,
                'min_stock' => 10,
                'status' => 'in_stock',
                'description' => 'Full CNC aluminum body, QMK/VIA programmable, hot-swappable Gateron Jupiter switches.',
                'image_url' => 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-LOG-MXM3S',
                'name' => 'Logitech MX Master 3S Performance Wireless Mouse',
                'category_id' => $categories->where('slug', 'peripherals-inputs')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Keychron Mechanical Hub')->first()->id,
                'purchase_price' => 68.00,
                'selling_price' => 99.00,
                'stock' => 0,
                'min_stock' => 15,
                'status' => 'out_of_stock',
                'description' => '8K DPI MagSpeed electromagnetic scroll wheel with quiet click mechanism.',
                'image_url' => 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-HM-EMBODY',
                'name' => 'Herman Miller Embody Ergonomic Task Chair',
                'category_id' => $categories->where('slug', 'workspace-ergonomics')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Herman Miller Commercial')->first()->id,
                'purchase_price' => 1250.00,
                'selling_price' => 1795.00,
                'stock' => 14,
                'min_stock' => 5,
                'status' => 'in_stock',
                'description' => 'Pixelated support matrix engineered to promote healthy blood circulation.',
                'image_url' => 'https://images.unsplash.com/photo-1580481077194-0f19c922a8eb?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-SNY-1000XM5',
                'name' => 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
                'category_id' => $categories->where('slug', 'audio-studio-gear')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Sony Pro AV & Audio')->first()->id,
                'purchase_price' => 260.00,
                'selling_price' => 399.00,
                'stock' => 4,
                'min_stock' => 10,
                'status' => 'low_stock',
                'description' => 'Industry-leading noise cancellation with two processors and 8 microphones for studio clarity.',
                'image_url' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-UBNT-UDMPRO',
                'name' => 'Ubiquiti UniFi Dream Machine Pro Security Gateway',
                'category_id' => $categories->where('slug', 'networking-servers')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Ubiquiti Networks Distribution')->first()->id,
                'purchase_price' => 295.00,
                'selling_price' => 379.00,
                'stock' => 22,
                'min_stock' => 6,
                'status' => 'in_stock',
                'description' => 'All-in-one 1U enterprise rackmount security gateway and network appliance with 10G SFP+.',
                'image_url' => 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-CAL-TS4',
                'name' => 'CalDigit TS4 Thunderbolt 4 18-Port Station',
                'category_id' => $categories->where('slug', 'peripherals-inputs')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Keychron Mechanical Hub')->first()->id,
                'purchase_price' => 290.00,
                'selling_price' => 399.00,
                'stock' => 3,
                'min_stock' => 8,
                'status' => 'low_stock',
                'description' => '98W power delivery with 2.5GbE, dual DisplayPort 1.4, and UHS-II SD card readers.',
                'image_url' => 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-SHR-SM7B',
                'name' => 'Shure SM7B Vocal Studio Dynamic Microphone',
                'category_id' => $categories->where('slug', 'audio-studio-gear')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Sony Pro AV & Audio')->first()->id,
                'purchase_price' => 280.00,
                'selling_price' => 399.00,
                'stock' => 29,
                'min_stock' => 8,
                'status' => 'in_stock',
                'description' => 'Legendary broadcast cardioid dynamic microphone with flat, wide-range frequency response.',
                'image_url' => 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60',
            ],
            [
                'product_code' => 'SKU-APP-STUDIO',
                'name' => 'Apple Studio Display 27" 5K Retina (Nano-Texture)',
                'category_id' => $categories->where('slug', 'displays-visuals')->first()->id,
                'supplier_id' => $suppliers->where('name', 'Apple Enterprise Logistics')->first()->id,
                'purchase_price' => 1480.00,
                'selling_price' => 1899.00,
                'stock' => 12,
                'min_stock' => 4,
                'status' => 'in_stock',
                'description' => '27-inch 5K Retina display with 12MP Ultra Wide camera and six-speaker sound system.',
                'image_url' => 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&auto=format&fit=crop&q=60',
            ],
        ];

        $products = Product::factory()
            ->count(count($curatedProducts))
            ->sequence(...$curatedProducts)
            ->create();

        // 5. Seed Historical Inbound & Outbound Goods & Transactions using Factories
        $now = Carbon::now();

        // Incoming goods
        $incomingBatches = [
            ['p_idx' => 0, 'qty' => 50, 'days_ago' => 20, 'ref' => 'IN-20260728-01', 'cost' => 2850],
            ['p_idx' => 1, 'qty' => 20, 'days_ago' => 18, 'ref' => 'IN-20260730-02', 'cost' => 740],
            ['p_idx' => 2, 'qty' => 60, 'days_ago' => 15, 'ref' => 'IN-20260801-03', 'cost' => 135],
            ['p_idx' => 4, 'qty' => 25, 'days_ago' => 10, 'ref' => 'IN-20260806-04', 'cost' => 1250],
            ['p_idx' => 5, 'qty' => 30, 'days_ago' => 7, 'ref' => 'IN-20260809-05', 'cost' => 260],
            ['p_idx' => 6, 'qty' => 35, 'days_ago' => 3, 'ref' => 'IN-20260813-06', 'cost' => 295],
            ['p_idx' => 8, 'qty' => 40, 'days_ago' => 1, 'ref' => 'IN-20260815-07', 'cost' => 280],
        ];

        foreach ($incomingBatches as $in) {
            $p = $products[$in['p_idx']];
            $date = $now->copy()->subDays($in['days_ago']);

            IncomingGood::factory()->create([
                'reference_no' => $in['ref'],
                'product_id' => $p->id,
                'supplier_id' => $p->supplier_id,
                'user_id' => $admin->id,
                'quantity' => $in['qty'],
                'unit_cost' => $in['cost'],
                'incoming_date' => $date->toDateString(),
                'notes' => 'Restock batch received and inspected at main bay.',
                'created_at' => $date,
                'updated_at' => $date,
            ]);

            Transaction::factory()->inbound()->create([
                'reference_no' => $in['ref'],
                'product_id' => $p->id,
                'user_id' => $admin->id,
                'quantity' => $in['qty'],
                'previous_stock' => max(0, $p->stock - $in['qty']),
                'current_stock' => $p->stock,
                'notes' => "Supplier batch receipt ref #{$in['ref']}",
                'transaction_date' => $date,
                'created_at' => $date,
                'updated_at' => $date,
            ]);
        }

        // Outgoing goods
        $outgoingBatches = [
            ['p_idx' => 0, 'qty' => 12, 'recipient' => 'Design & AI Research Lab', 'days_ago' => 12, 'ref' => 'OUT-20260804-01', 'price' => 3499],
            ['p_idx' => 1, 'qty' => 14, 'recipient' => 'Frontend Engineering Pod B', 'days_ago' => 9, 'ref' => 'OUT-20260807-02', 'price' => 999],
            ['p_idx' => 2, 'qty' => 15, 'recipient' => 'Core Systems Team', 'days_ago' => 6, 'ref' => 'OUT-20260810-03', 'price' => 199],
            ['p_idx' => 3, 'qty' => 30, 'recipient' => 'Executive Floor Setup', 'days_ago' => 5, 'ref' => 'OUT-20260811-04', 'price' => 99],
            ['p_idx' => 4, 'qty' => 11, 'recipient' => 'Remote Ergonomic Program', 'days_ago' => 4, 'ref' => 'OUT-20260812-05', 'price' => 1795],
            ['p_idx' => 5, 'qty' => 25, 'recipient' => 'Audio Production Guild', 'days_ago' => 2, 'ref' => 'OUT-20260814-06', 'price' => 399],
            ['p_idx' => 6, 'qty' => 13, 'recipient' => 'Server Room Expansion', 'days_ago' => 1, 'ref' => 'OUT-20260815-07', 'price' => 379],
            ['p_idx' => 8, 'qty' => 11, 'recipient' => 'Podcast & Media Studio', 'days_ago' => 0, 'ref' => 'OUT-20260816-08', 'price' => 399],
        ];

        foreach ($outgoingBatches as $out) {
            $p = $products[$out['p_idx']];
            $date = $now->copy()->subDays($out['days_ago']);

            OutgoingGood::factory()->create([
                'reference_no' => $out['ref'],
                'product_id' => $p->id,
                'user_id' => $staff->id,
                'quantity' => $out['qty'],
                'unit_price' => $out['price'],
                'recipient' => $out['recipient'],
                'outgoing_date' => $date->toDateString(),
                'notes' => "Dispatched for internal team requisition #{$out['ref']}.",
                'created_at' => $date,
                'updated_at' => $date,
            ]);

            Transaction::factory()->outbound()->create([
                'reference_no' => $out['ref'],
                'product_id' => $p->id,
                'user_id' => $staff->id,
                'quantity' => -$out['qty'],
                'previous_stock' => $p->stock + $out['qty'],
                'current_stock' => $p->stock,
                'notes' => "Requisition dispatch to {$out['recipient']}",
                'transaction_date' => $date,
                'created_at' => $date,
                'updated_at' => $date,
            ]);
        }
    }
}
