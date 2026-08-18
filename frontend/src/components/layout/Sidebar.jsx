import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  Truck,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../utils/cn';

export function Sidebar({ isCollapsed, onToggleCollapse, isMobileOpen, onCloseMobile }) {
  const { user, logout, isAdmin } = useAuth();

  const navigation = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Products', to: '/products', icon: Package },
    { name: 'Categories', to: '/categories', icon: Layers, adminOnly: true },
    { name: 'Suppliers', to: '/suppliers', icon: Truck, adminOnly: true },
    { name: 'Incoming Stock', to: '/incoming', icon: ArrowDownLeft },
    { name: 'Outgoing Stock', to: '/outgoing', icon: ArrowUpRight },
    { name: 'Transactions', to: '/transactions', icon: Receipt },
    { name: 'User Management', to: '/users', icon: Users, adminOnly: true },
    { name: 'Settings', to: '/settings', icon: Settings },
  ];

  const visibleNav = navigation.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-[#0B111E] border-r border-slate-800/80 transition-all duration-300',
          isCollapsed ? 'w-20' : 'w-64',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Logo & Header */}
        <div
          className={cn(
            'h-16 flex items-center border-b border-slate-800/80 transition-all duration-200',
            isCollapsed ? 'justify-center px-2' : 'justify-between px-5'
          )}
        >
          {isCollapsed ? (
            <button
              onClick={onToggleCollapse}
              title="Expand Sidebar"
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 hover:scale-105 transition cursor-pointer group"
            >
              <span className="font-extrabold text-white text-lg tracking-wider group-hover:hidden">I</span>
              <ChevronRight className="w-5 h-5 text-white hidden group-hover:block" />
            </button>
          ) : (
            <>
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
                  <span className="font-extrabold text-white text-lg tracking-wider">I</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-white text-base tracking-wider leading-none font-heading">
                    INVENTIO
                  </span>
                  <span className="text-[10px] text-indigo-400 font-mono tracking-widest uppercase mt-0.5">
                    Enterprise
                  </span>
                </div>
              </div>

              <button
                onClick={onToggleCollapse}
                title="Collapse Sidebar"
                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 no-scrollbar">
          {visibleNav.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              title={isCollapsed ? item.name : undefined}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative',
                  isCollapsed && 'justify-center px-0 py-2.5',
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/20 to-indigo-500/10 text-indigo-300 border border-indigo-500/30 shadow-inner'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      'w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110',
                      isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                    )}
                  />
                  {!isCollapsed && <span>{item.name}</span>}
                  {isActive && !isCollapsed && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-sm shadow-indigo-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Card & Logout Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
          {isCollapsed ? (
            <button
              onClick={logout}
              title={`Sign Out (${user?.name})`}
              className="w-full flex items-center justify-center p-3 rounded-xl bg-rose-950/30 hover:bg-rose-600 border border-rose-500/30 text-rose-400 hover:text-white shadow-lg transition-all duration-200 cursor-pointer group"
            >
              <LogOut className="w-5 h-5 transition-transform group-hover:scale-110" />
            </button>
          ) : (
            <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white shrink-0 shadow">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span
                    className={cn(
                      'text-[10px] font-mono uppercase px-1.5 py-0.2 rounded',
                      isAdmin
                        ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    )}
                  >
                    {user?.role}
                  </span>
                </div>
              </div>
              <button
                onClick={logout}
                title="Logout"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
