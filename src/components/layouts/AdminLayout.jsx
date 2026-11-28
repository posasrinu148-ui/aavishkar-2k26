import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../common/Icon';
import { useApp } from '../../context/AppContext';

export default function AdminLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { adminUser, logoutAdmin, products, artisans, scanLogs } = useApp();

  const pendingProductsCount = products.filter(p => p.status === 'pending_review').length;
  const pendingArtisansCount = artisans.filter(a => a.status === 'pending').length;
  const suspiciousScansCount = scanLogs.filter(s => s.flaggedSuspicious).length;

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  const navItems = [
    {
      label: 'Command Dashboard',
      path: '/admin/dashboard',
      icon: 'dashboard',
      badge: null
    },
    {
      label: 'Pending Products',
      path: '/admin/dashboard#products',
      icon: 'inventory_2',
      badge: pendingProductsCount > 0 ? pendingProductsCount : null
    },
    {
      label: 'Artisan Queue',
      path: '/admin/dashboard#artisans',
      icon: 'how_to_reg',
      badge: pendingArtisansCount > 0 ? pendingArtisansCount : null
    },
    {
      label: 'Scan Alerts',
      path: '/admin/dashboard#scans',
      icon: 'warning',
      badge: suspiciousScansCount > 0 ? suspiciousScansCount : null,
      badgeColor: 'bg-red-100 text-red-800'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <div className="flex flex-1">
        {/* Left Sidebar */}
        <aside className="w-64 sm:w-72 bg-surface-container-low border-r border-outline-variant/30 flex flex-col justify-between shrink-0 shadow-sm z-30">
          <div>
            {/* Header branding */}
            <div className="p-5 border-b border-outline-variant/20">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-sm">
                  <Icon name="shield" size={20} className="text-secondary-fixed" />
                </div>
                <div>
                  <div className="font-headline-sm text-sm text-primary tracking-tight font-medium leading-none">
                    AUDIT CORE
                  </div>
                  <div className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider mt-0.5">
                    Council Command
                  </div>
                </div>
              </Link>
            </div>

            {/* Navigation links */}
            <nav className="p-3 space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path || (item.path.includes('#') && location.hash === item.path.split('#')[1]);
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-label-md transition-colors ${
                      isActive
                        ? 'bg-surface-container-high text-primary font-bold shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon name={item.icon} size={18} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== null && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor || 'bg-amber-100 text-amber-800'}`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Admin user info footer with Logout */}
          <div className="p-4 border-t border-outline-variant/20 bg-surface-container/50 flex items-center justify-between text-xs">
            <div className="flex flex-col">
              <span className="font-semibold text-primary">{adminUser.role || 'Council Verifier'}</span>
              <span className="text-[11px] text-on-surface-variant font-code-data">{adminUser.email || 'Admin'}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-on-surface-variant hover:text-error transition-colors rounded hover:bg-surface-container"
              title="Sign Out"
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </aside>

        {/* Admin Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Top Status Bar */}
          <header className="h-14 bg-surface-container-lowest border-b border-outline-variant/30 px-6 flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
              <span className="text-xs font-label-md text-on-surface uppercase tracking-wider font-medium">
                Active Verification Node
              </span>
            </div>
            <div className="text-xs text-on-surface-variant font-code-data">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
