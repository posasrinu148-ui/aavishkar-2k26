import React, { useState } from 'react';
import Icon from '../common/Icon';
import Button from '../common/Button';

export default function QrCodeCard({ verificationCode, certificateCode, title }) {
  const [copied, setCopied] = useState(false);
  const verifyUrl = `${window.location.origin}/verify/${verificationCode || certificateCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-space-md flex flex-col items-center gap-3 text-center">
      <div className="w-40 h-40 bg-surface-container-low p-2 rounded-lg border border-outline-variant/40 flex items-center justify-center relative shadow-inner">
        {/* SVG Representation of Physical QR Tag */}
        <svg viewBox="0 0 100 100" className="w-full h-full text-primary" fill="currentColor">
          {/* Outer Border */}
          <rect x="5" y="5" width="90" height="90" fill="none" stroke="currentColor" strokeWidth="2" rx="4" />
          {/* Top Left Marker */}
          <rect x="12" y="12" width="22" height="22" rx="2" fill="currentColor" />
          <rect x="16" y="16" width="14" height="14" fill="#fdf9f2" />
          <rect x="19" y="19" width="8" height="8" fill="currentColor" />
          {/* Top Right Marker */}
          <rect x="66" y="12" width="22" height="22" rx="2" fill="currentColor" />
          <rect x="70" y="16" width="14" height="14" fill="#fdf9f2" />
          <rect x="73" y="19" width="8" height="8" fill="currentColor" />
          {/* Bottom Left Marker */}
          <rect x="12" y="66" width="22" height="22" rx="2" fill="currentColor" />
          <rect x="16" y="70" width="14" height="14" fill="#fdf9f2" />
          <rect x="19" y="73" width="8" height="8" fill="currentColor" />
          {/* Decorative simulated data matrix cells */}
          <rect x="40" y="14" width="6" height="6" />
          <rect x="50" y="14" width="6" height="6" />
          <rect x="44" y="24" width="12" height="6" />
          <rect x="14" y="44" width="6" height="12" />
          <rect x="26" y="48" width="6" height="6" />
          <rect x="40" y="40" width="20" height="20" rx="3" fill="#9d4225" />
          <circle cx="50" cy="50" r="4" fill="#fdf9f2" />
          <rect x="68" y="44" width="18" height="6" />
          <rect x="74" y="54" width="12" height="6" />
          <rect x="40" y="70" width="8" height="8" />
          <rect x="54" y="68" width="6" height="14" />
          <rect x="68" y="72" width="18" height="14" />
        </svg>
        <span className="absolute bottom-1 right-2 font-code-data text-[9px] bg-surface-container-high px-1 rounded text-on-surface-variant">
          NTAG213
        </span>
      </div>

      <div className="flex flex-col">
        <span className="font-code-data text-xs text-secondary font-semibold uppercase">
          {verificationCode || "PROD-TAG"}
        </span>
        <span className="text-[11px] text-on-surface-variant font-code-data">
          Cert: {certificateCode || "PENDING"}
        </span>
      </div>

      <div className="flex items-center gap-2 w-full pt-1">
        <Button size="sm" variant="outline" className="flex-1 text-xs" onClick={handleCopy} icon={copied ? "check" : "content_copy"}>
          {copied ? "Copied" : "Copy Link"}
        </Button>
        <Button
          size="sm"
          variant="primary"
          className="flex-1 text-xs"
          onClick={() => window.open(`/verify/${verificationCode || certificateCode}`, '_blank')}
          icon="open_in_new"
        >
          Verify
        </Button>
      </div>
    </div>
  );
}
