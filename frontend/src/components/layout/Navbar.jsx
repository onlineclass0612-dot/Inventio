import React, { useState, useEffect } from 'react';
import { Menu, Bell, Search, AlertTriangle, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { productService } from '../../services/productService';
import { Link } from 'react-router-dom';

export function Navbar({ onOpenMobile }) {
  const { user, isAdmin } = useAuth();
  const [lowStockItems, setLowStockItems] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch low stock items for notification center
  useEffect(() => {
    async function fetchLowStock() {
      try {
        const res = await productService.getLowStockProducts();
        setLowStockItems(res.data || []);
      } catch {
        // Silent fail
      }
    }
    fetchLowStock();
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0B111E]/85 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between">
      {/* Left Trigger & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 lg:hidden transition"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>System Online • Laravel Sanctum API Connected</span>
        </div>
      </div>

      {/* Right Controls: Notifications & User */}
      <div className="flex items-center gap-3">
        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition relative"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {lowStockItems.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#0B111E] animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl glass-panel p-4 shadow-2xl z-50 border border-slate-700/80">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-indigo-400" />
                  <h4 className="text-sm font-bold text-white">System Notifications</h4>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {lowStockItems.length} Warnings
                </span>
              </div>

              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                {lowStockItems.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    All product inventories are well-stocked.
                  </p>
                ) : (
                  lowStockItems.map((item) => (
                    <Link
                      key={item.id}
                      to="/products"
                      onClick={() => setShowNotifications(false)}
                      className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/70 border border-slate-800 transition group"
                    >
                      <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white truncate group-hover:text-indigo-300 transition">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Stock: <span className="text-amber-400 font-bold">{item.stock}</span> (Min:{' '}
                          {item.min_stock})
                        </p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Pill */}
        <Link
          to="/settings"
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center font-bold text-xs text-white">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-slate-200 leading-none">{user?.name}</p>
            <p className="text-[10px] text-slate-400 uppercase font-mono mt-0.5">{user?.role}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
