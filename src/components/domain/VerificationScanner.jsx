import React, { useState, useEffect } from 'react';
import Icon from '../common/Icon';

/**
 * Interactive holographic / laser scanner HUD for QR & NFC provenance verification
 */
export default function VerificationScanner({
  code = 'KALAM-8842',
  tagType = 'NFC / QR Dual-Anchor',
  className = '',
  onScanComplete
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(15);

  const verificationStages = [
    { label: 'Targeting Physical Provenance Tag...', detail: 'NFC Forum Type 2 / High-Density QR' },
    { label: 'Connecting to National Craft Council Ledger...', detail: 'PostgreSQL Provenance Chain' },
    { label: 'Auditing HMAC-SHA256 Telemetry Hash...', detail: 'Zero-Knowledge IP Pseudonymization' },
    { label: 'Verifying Human Council Certificate Authority...', detail: 'Geographical Indication Registry' }
  ];

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setCurrentStep(1);
      setProgress(45);
    }, 220);

    const timer2 = setTimeout(() => {
      setCurrentStep(2);
      setProgress(75);
    }, 450);

    const timer3 = setTimeout(() => {
      setCurrentStep(3);
      setProgress(98);
      if (onScanComplete) {
        onScanComplete();
      }
    }, 700);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onScanComplete]);

  return (
    <div className={`w-full max-w-xl mx-auto bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-6 sm:p-8 shadow-md flex flex-col items-center gap-6 relative overflow-hidden animate-fade-in ${className}`}>
      {/* Background ambient gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/5 via-transparent to-primary/5 pointer-events-none" />

      {/* Top Protocol Status Header */}
      <div className="w-full flex items-center justify-between border-b border-outline-variant/20 pb-3 relative z-10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-ping" />
          <span className="text-[11px] font-code-data uppercase tracking-wider text-secondary font-bold">
            Live Provenance Interrogation
          </span>
        </div>
        <span className="text-xs font-code-data text-on-surface-variant bg-surface-container px-2.5 py-0.5 rounded">
          {tagType}
        </span>
      </div>

      {/* Viewfinder Target Area */}
      <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-2xl bg-primary-container/90 flex items-center justify-center border border-secondary/30 shadow-inner overflow-hidden my-2">
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: 'radial-gradient(circle, #ffdbd0 1px, transparent 1px)',
            backgroundSize: '16px 16px'
          }}
        />

        {/* Viewfinder Corner Reticles */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-secondary rounded-tl" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-secondary rounded-tr" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-secondary rounded-bl" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-secondary rounded-br" />

        {/* Concentric NFC Ripple Waves */}
        <div className="absolute w-24 h-24 rounded-full border border-secondary/40 animate-nfc-ripple-1 pointer-events-none" />
        <div className="absolute w-24 h-24 rounded-full border border-secondary/30 animate-nfc-ripple-2 pointer-events-none" />
        <div className="absolute w-24 h-24 rounded-full border border-secondary/20 animate-nfc-ripple-3 pointer-events-none" />

        {/* Moving Laser Scanline with luminous glow */}
        <div className="animate-scanline bg-gradient-to-r from-transparent via-secondary to-transparent shadow-[0_0_12px_rgba(253,140,104,0.9)] pointer-events-none" />

        {/* Center Target Holographic Emblem */}
        <div className="relative z-10 flex flex-col items-center justify-center gap-2 text-surface-container-lowest">
          <div className="w-14 h-14 rounded-full bg-surface-container-lowest/10 backdrop-blur-xs border border-surface-container-lowest/20 flex items-center justify-center animate-pulse">
            <Icon name="qr_code_scanner" size={32} className="text-secondary-fixed" />
          </div>
          <span className="font-code-data text-[11px] tracking-widest text-surface-container-lowest uppercase font-medium">
            {code}
          </span>
        </div>

        {/* Radar beam rotation indicator */}
        <div className="absolute inset-0 animate-radar opacity-10 pointer-events-none">
          <div className="w-1/2 h-1/2 bg-gradient-to-br from-secondary to-transparent" />
        </div>
      </div>

      {/* Progress Bar & Stage Ticker */}
      <div className="w-full max-w-md flex flex-col gap-3 relative z-10">
        <div className="flex items-center justify-between text-xs font-code-data">
          <span className="text-primary font-semibold truncate max-w-[80%]">
            {verificationStages[currentStep]?.label}
          </span>
          <span className="text-secondary font-bold font-code-data">
            {progress}%
          </span>
        </div>

        {/* Progress Bar Track */}
        <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-secondary to-primary rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-on-surface-variant font-code-data pt-1">
          <span>Target ID: <strong className="text-primary">{code}</strong></span>
          <span>Security: <strong className="text-emerald-700">HMAC-SHA256</strong></span>
        </div>
      </div>
    </div>
  );
}
