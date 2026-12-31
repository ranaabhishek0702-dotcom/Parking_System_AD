import React from 'react';

/** The Park Sense mark: deep green tile, white P, amber dot on the top-right corner. */
export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} role="img" aria-label="Park Sense">
      <rect x="26" y="46" width="460" height="460" rx="96" fill="#1E4D39" />
      <path
        fill="#F7F5EF"
        fillRule="evenodd"
        d="M150 190h127a76 76 0 0 1 0 152H205v52h-55zm55 44v64h68a32 32 0 0 0 0-64z"
      />
      <circle cx="452.6" cy="46" r="40" fill="#E8A33B" />
    </svg>
  );
}

/** Mark plus wordmark and tagline, for wide headers. */
export function BrandLockup({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <BrandMark className="h-9 w-9" />
      <div className="leading-tight">
        <div className="text-[15px] font-semibold tracking-tight text-ink">Park Sense</div>
        <div className="text-[11px] text-ink-muted">Park It</div>
      </div>
    </div>
  );
}
