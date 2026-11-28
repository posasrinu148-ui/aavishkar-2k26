import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../common/Icon';
import DemoNotice from '../common/DemoNotice';

export default function PublicLayout({ children }) {
  const [searchInput, setSearchInput] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/verify/${searchInput.trim()}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <DemoNotice />

      {/* Public Header matching Stitch Design */}
      <header className="sticky top-0 w-full z-40 bg-surface/90 backdrop-blur-md border-b border-outline-variant/30 shadow-sm">
        <div className="h-16 max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <Icon name="qr_code_2" size={22} className="text-secondary-fixed" />
            </div>
            <div>
              <span className="font-headline-sm text-base sm:text-lg text-primary tracking-tight font-medium leading-none block">
                NATIONAL ARTISAN REGISTRY
              </span>
              <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider block">
                Public Provenance Ledger
              </span>
            </div>
          </Link>

          {/* Quick Manual Code Search */}
          <form onSubmit={handleSearch} className="hidden sm:flex items-center relative max-w-xs w-full">
            <input
              type="text"
              placeholder="Enter Certificate / Product Code"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/50 rounded px-3 py-1.5 pl-8 text-xs font-code-data text-on-surface placeholder:text-outline focus:outline-none focus:border-primary uppercase"
            />
            <Icon name="search" size={16} className="absolute left-2.5 text-outline pointer-events-none" />
          </form>

          {/* Switch Portal Link */}
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/artisan/login" className="text-xs text-on-surface-variant hover:text-primary font-medium">
              Artisan Portal
            </Link>
            <Link to="/admin/login" className="text-xs bg-primary text-on-primary px-3 py-1.5 rounded font-label-md hover:bg-primary-container transition-colors">
              Council Admin
            </Link>
          </div>
        </div>

        {/* Mobile search bar */}
        <div className="sm:hidden px-4 py-2 bg-surface-container-low border-t border-outline-variant/20">
          <form onSubmit={handleSearch} className="flex items-center relative w-full">
            <input
              type="text"
              placeholder="Enter Certificate Code"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded px-3 py-1.5 pl-8 text-xs font-code-data text-on-surface placeholder:text-outline focus:outline-none focus:border-primary uppercase"
            />
            <Icon name="search" size={16} className="absolute left-2.5 text-outline pointer-events-none" />
          </form>
        </div>
      </header>

      {/* Main Verification Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 md:py-8">
        {children}
      </main>

      {/* Public Footer */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant/30 py-6 px-6 text-center text-xs text-on-surface-variant">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Icon name="verified_user" size={16} className="text-secondary" />
            <span>Tamper-evident anti-transfer label verification platform.</span>
          </div>
          <span className="font-code-data text-[11px]">
            National Council for Craft Authenticity & Heritage Traceability
          </span>
        </div>
      </footer>
    </div>
  );
}
