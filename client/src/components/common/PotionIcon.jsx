import React from 'react';

export function formatPotionQty(value) {
  const num = Math.round(Number(value || 0) * 2) / 2;
  if (!Number.isFinite(num) || num <= 0) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

export function PotionIcon({ size = 18, className = '', title }) {
  return (
    <img
      src="/recovery-potion.png"
      alt=""
      width={size}
      height={size}
      className={`recovery-potion-icon ${className}`.trim()}
      aria-hidden="true"
      title={title}
      draggable={false}
    />
  );
}
