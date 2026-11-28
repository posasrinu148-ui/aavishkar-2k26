import React from 'react';
import Icon from './Icon';

export default function Badge({ status, label, className = '' }) {
  const normalized = (status || label || '').toLowerCase();

  let styles = 'bg-surface-container-high text-on-surface-variant border-outline-variant/40';
  let iconName = 'info';

  if (normalized.includes('approved') || normalized.includes('active') || normalized.includes('verified')) {
    styles = 'bg-emerald-50 text-emerald-800 border-emerald-300';
    iconName = 'check_circle';
  } else if (normalized.includes('pending') || normalized.includes('review')) {
    styles = 'bg-amber-50 text-amber-800 border-amber-300';
    iconName = 'hourglass_empty';
  } else if (normalized.includes('reject') || normalized.includes('revoked') || normalized.includes('warning') || normalized.includes('suspicious')) {
    styles = 'bg-red-50 text-red-800 border-red-300';
    iconName = 'error';
  } else if (normalized.includes('draft')) {
    styles = 'bg-stone-100 text-stone-700 border-stone-300';
    iconName = 'edit_note';
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-label-sm uppercase tracking-wider border font-medium ${styles} ${className}`}>
      <Icon name={iconName} size={13} />
      <span>{label || status}</span>
    </span>
  );
}
