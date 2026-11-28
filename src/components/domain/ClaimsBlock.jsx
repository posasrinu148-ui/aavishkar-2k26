import React from 'react';
import Icon from '../common/Icon';

export default function ClaimsBlock({ verifiedClaims = [], artisanClaims = [] }) {
  return (
    <div className="w-full bg-surface-container-lowest rounded-xl p-space-lg border border-outline-variant/30 flex flex-col gap-space-md">
      <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
        <h4 className="font-headline-sm text-base text-primary font-medium flex items-center gap-2">
          <Icon name="verified_user" size={18} className="text-secondary" />
          Two-Tier Provenance Transparency Record
        </h4>
        <span className="text-xs text-on-surface-variant font-code-data">SPEC-SEC §5</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        {/* Tier 1: Platform-Verified Facts */}
        <div className="p-space-md bg-emerald-50/70 border border-emerald-200 rounded-lg flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-emerald-900 font-label-md text-xs uppercase tracking-wider font-semibold">
            <Icon name="verified" size={16} className="text-emerald-700" />
            <span>Platform-Verified Facts</span>
          </div>
          <p className="text-xs text-emerald-800 leading-relaxed">
            Forensically audited by Council verifiers; backed by physical evidence & tamper-evident label.
          </p>
          <ul className="mt-1 space-y-1.5">
            {verifiedClaims.length > 0 ? (
              verifiedClaims.map((claim, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-xs text-emerald-950 font-body-sm">
                  <Icon name="check" size={14} className="text-emerald-700 shrink-0 mt-0.5" />
                  <span>{claim}</span>
                </li>
              ))
            ) : (
              <li className="text-xs text-emerald-800 italic">Audit in progress by registry council.</li>
            )}
          </ul>
        </div>

        {/* Tier 2: Artisan-Submitted Claims */}
        <div className="p-space-md bg-amber-50/60 border border-amber-200 rounded-lg flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-amber-900 font-label-md text-xs uppercase tracking-wider font-semibold">
            <Icon name="history_edu" size={16} className="text-amber-700" />
            <span>Artisan-Submitted Claims</span>
          </div>
          <p className="text-xs text-amber-800 leading-relaxed">
            Declared by the artisan and checked for plausibility during initial profile screening.
          </p>
          <ul className="mt-1 space-y-1.5">
            {artisanClaims.length > 0 ? (
              artisanClaims.map((claim, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-xs text-amber-950 font-body-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0 mt-1.5"></span>
                  <span>{claim}</span>
                </li>
              ))
            ) : (
              <li className="text-xs text-amber-800 italic">No additional artisan claims registered.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
