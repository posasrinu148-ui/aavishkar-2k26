import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/common/Icon';

export default function HomePage() {
  const [code, setCode] = useState('');
  const navigate = useNavigate();

  const handleVerify = (e) => {
    e.preventDefault();
    if (code.trim()) {
      navigate(`/verify/${code.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Header */}
      <header className="h-16 w-full bg-surface-container-lowest border-b border-outline-variant/30 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-xs">
            <Icon name="qr_code_2" size={22} className="text-secondary-fixed" />
          </div>
          <div>
            <span className="font-headline-sm text-sm sm:text-base text-primary tracking-tight font-medium leading-none block">
              NATIONAL ARTISAN REGISTRY
            </span>
            <span className="font-label-sm text-[10px] text-on-surface-variant uppercase tracking-wider block">
              Public Provenance Ledger
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/artisan/login"
            className="text-xs font-medium text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-surface-container-high/50"
          >
            <Icon name="palette" size={16} />
            <span>Artisan Portal</span>
          </Link>

          <Link
            to="/admin/login"
            className="text-xs bg-primary text-on-primary px-3.5 py-1.5 rounded-lg font-label-md hover:bg-primary-container transition-all flex items-center gap-1.5 shadow-xs"
          >
            <Icon name="shield" size={15} />
            <span>Council Login</span>
          </Link>
        </nav>
      </header>

      {/* Hero Verification Center */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 sm:py-24 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center gap-6 relative z-10 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container rounded-full text-xs font-code-data text-secondary border border-outline-variant/30">
            <span className="w-2 h-2 rounded-full bg-secondary animate-ping" />
            <span>Cryptographic Handcraft Verification</span>
          </div>

          <h1 className="font-headline-lg text-3xl sm:text-5xl text-primary font-medium tracking-tight">
            National Craft Provenance Registry
          </h1>

          <p className="text-sm sm:text-base text-on-surface-variant max-w-lg leading-relaxed">
            Verify the physical-to-digital authenticity of genuine certified Indian handcraft artifacts.
          </p>

          {/* Verification Code Search Bar */}
          <div className="w-full max-w-lg mt-2">
            <form
              onSubmit={handleVerify}
              className="flex items-center gap-2 bg-surface-container-lowest p-2 rounded-2xl border border-outline-variant/60 shadow-md focus-within:ring-2 focus-within:ring-secondary/40 focus-within:border-secondary transition-all"
            >
              <div className="relative flex items-center justify-center ml-2.5">
                <Icon name="qr_code_scanner" size={24} className="text-secondary" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-secondary rounded-full animate-ping" />
              </div>

              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Scan or Enter Tag / Certificate Code"
                className="w-full bg-transparent text-xs sm:text-sm font-code-data text-on-surface placeholder:text-outline focus:outline-none px-2 uppercase"
                required
              />

              <button
                type="submit"
                className="bg-primary text-on-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-label-md hover:bg-primary-container transition-all hover:scale-105 active:scale-95 shrink-0 flex items-center gap-1.5 shadow-sm"
              >
                <span>Verify</span>
                <Icon name="arrow_forward" size={16} />
              </button>
            </form>
          </div>

          {/* 3 Minimal Feature Cards */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-outline-variant/20 text-left">
            <div className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-xl flex flex-col gap-1.5 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary">
                <Icon name="nfc" size={18} />
              </div>
              <h3 className="font-headline-sm text-sm text-primary font-medium mt-1">Dual-Anchor Label</h3>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Physical anti-transfer NFC and QR label bonded directly to artifact.
              </p>
            </div>

            <div className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-xl flex flex-col gap-1.5 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                <Icon name="verified" size={18} />
              </div>
              <h3 className="font-headline-sm text-sm text-primary font-medium mt-1">Council Audited</h3>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Creation evidence and technique verified by regional craft council desks.
              </p>
            </div>

            <div className="p-4 bg-surface-container-lowest border border-outline-variant/30 rounded-xl flex flex-col gap-1.5 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-emerald-800">
                <Icon name="lock" size={18} />
              </div>
              <h3 className="font-headline-sm text-sm text-primary font-medium mt-1">Immutable Ledger</h3>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                HMAC-SHA256 authenticated provenance with anomaly velocity monitoring.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full bg-surface-container-lowest border-t border-outline-variant/30 py-5 px-6 text-center text-xs text-on-surface-variant">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>National Artisan Registry — Physical-to-Digital Provenance Authority</span>
          <span className="font-code-data text-[11px]">HMAC-SHA256 • Verified Ledger Infrastructure</span>
        </div>
      </footer>
    </div>
  );
}
