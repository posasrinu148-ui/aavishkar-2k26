import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../common/Icon';
import Badge from '../common/Badge';
import { useApp } from '../../context/AppContext';

export default function ArtisanLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentArtisan, logoutArtisan } = useApp();

  const navLinks = [
    { label: 'Overview / Dashboard', path: '/artisan/dashboard', icon: 'dashboard' },
    { label: 'Register New Product', path: '/artisan/products/new', icon: 'add_circle' },
    { label: 'Artisan Account & ID', path: '/artisan/login', icon: 'badge' },
  ];

  const handleLogout = () => {
    logoutArtisan();
    navigate('/artisan/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Header */}
      <header className="sticky top-0 w-full z-40 bg-surface/90 backdrop-blur-md border-b border-outline-variant/30 shadow-sm">
        <div className="h-16 max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shadow-sm">
                <Icon name="verified" size={22} className="text-secondary-fixed" />
              </div>
              <div>
                <span className="font-headline-sm text-lg text-primary tracking-tight font-medium leading-none block">
                  NAP REGISTRY
                </span>
                <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider block">
                  Artisan Provenance Authority
                </span>
              </div>
            </Link>

            {/* Artisan Status Chip */}
            {currentArtisan && (
              <div className="hidden md:flex items-center gap-2 pl-3 border-l border-outline-variant/30">
                <Badge
                  status={currentArtisan.status === 'approved' ? 'Active Artisan' : 'Verification Pending'}
                  className="py-0.5 text-[11px]"
                />
                <span className="text-xs text-on-surface-variant font-medium">
                  {currentArtisan.craftType}
                </span>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-1.5 rounded-lg text-xs font-label-md font-medium transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-surface-container-high text-primary font-bold shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <Icon name={link.icon} size={16} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action / Profile Header */}
          <div className="flex items-center gap-3">
            {currentArtisan && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary font-semibold text-xs shadow-xs">
                  {currentArtisan.fullName?.charAt(0) || 'A'}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-semibold text-primary leading-tight">{currentArtisan.fullName}</span>
                  <span className="text-[10px] text-on-surface-variant">{currentArtisan.region || 'Artisan'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="ml-2 text-xs text-on-surface-variant hover:text-error transition-colors p-1.5 rounded-lg hover:bg-surface-container"
                  title="Log out of Artisan Workspace"
                >
                  <Icon name="logout" size={16} />
                </button>
              </div>
            )}

            {!currentArtisan && (
              <Link
                to="/artisan/login"
                className="text-xs bg-primary text-on-primary px-3 py-1.5 rounded-lg font-medium"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="lg:hidden flex items-center justify-around px-2 py-1.5 border-t border-outline-variant/20 bg-surface-container-low text-xs">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-2 py-1 rounded flex items-center gap-1 ${
                location.pathname === link.path ? 'font-bold text-primary' : 'text-on-surface-variant'
              }`}
            >
              <Icon name={link.icon} size={15} />
              <span>{link.label.split(' ')[0]}</span>
            </Link>
          ))}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant/30 py-4 px-6 text-center text-xs text-on-surface-variant">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>National Artisan Registry © 2026 — Verified Provenance Infrastructure</span>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/admin/login" className="text-on-surface-variant hover:text-primary underline">
              Council Admin
            </Link>
            <Link to="/verify" className="text-on-surface-variant hover:text-primary underline">
              Customer QR Verification
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
