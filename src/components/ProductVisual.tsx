import { useState } from 'react';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  className?: string;
}

function TextileSvgIllustration({ kind }: { kind: string }) {
  if (kind === 'svg:dupatta') {
    return (
      <div className="w-full h-full bg-[#F4F2EE] flex items-center justify-center p-6">
        <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <rect x="34" y="28" width="252" height="184" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
          <path d="M70 50 L250 50 L225 186 L95 186 Z" fill="#F8FAFC" stroke="#0B1F3A" strokeWidth="2" />
          <path d="M76 56 L244 56 L241 72 L79 72 Z" fill="#E65C00" />
          <path d="M92 166 L228 166 L225 180 L95 180 Z" fill="#0B1F3A" />
          <g stroke="#E65C00" strokeWidth="1.5" fill="none">
            <circle cx="160" cy="118" r="22" />
            <circle cx="160" cy="118" r="10" fill="#0B1F3A" fillOpacity="0.1" />
            <path d="M160 88 L160 96 M160 140 L160 148 M130 118 L138 118 M182 118 L190 118" />
          </g>
          <g stroke="#E65C00" strokeWidth="2">
            <line x1="104" y1="186" x2="100" y2="200" />
            <line x1="126" y1="186" x2="124" y2="200" />
            <line x1="148" y1="186" x2="147" y2="200" />
            <line x1="172" y1="186" x2="173" y2="200" />
            <line x1="194" y1="186" x2="196" y2="200" />
            <line x1="216" y1="186" x2="220" y2="200" />
          </g>
        </svg>
      </div>
    );
  }

  if (kind === 'svg:rumal') {
    return (
      <div className="w-full h-full bg-[#F4F2EE] flex items-center justify-center p-6">
        <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <g transform="translate(46, 36)">
            <rect x="0" y="0" width="136" height="136" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <rect x="12" y="12" width="112" height="112" rx="3" fill="none" stroke="#0B1F3A" strokeWidth="2" />
            <rect x="20" y="20" width="96" height="96" rx="2" fill="none" stroke="#E65C00" strokeWidth="1" strokeDasharray="4 3" />
          </g>
          <g transform="translate(106, 60)">
            <rect x="0" y="0" width="144" height="144" rx="6" fill="#FFFFFF" stroke="#0B1F3A" strokeWidth="1.5" />
            <rect x="12" y="12" width="120" height="120" rx="3" fill="#F8FAFC" stroke="#0B1F3A" strokeWidth="2.5" />
            <rect x="22" y="22" width="100" height="100" rx="2" fill="none" stroke="#E65C00" strokeWidth="1.5" />
            <path d="M56 72 L72 56 L88 72 L72 88 Z" fill="#E65C00" fillOpacity="0.18" stroke="#E65C00" strokeWidth="1.5" />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#F4F2EE] flex items-center justify-center p-6">
      <svg viewBox="0 0 320 240" className="w-full h-full max-w-[260px]" aria-hidden="true">
        <rect x="50" y="48" width="220" height="44" rx="6" fill="#0B1F3A" />
        <rect x="64" y="54" width="192" height="6" rx="2" fill="#FFFFFF" fillOpacity="0.2" />
        <rect x="44" y="96" width="232" height="46" rx="6" fill="#E65C00" />
        <rect x="58" y="102" width="204" height="6" rx="2" fill="#FFFFFF" fillOpacity="0.25" />
        <rect x="54" y="146" width="212" height="44" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <line x1="72" y1="158" x2="248" y2="158" stroke="#0B1F3A" strokeWidth="1.5" strokeDasharray="6 4" />
      </svg>
    </div>
  );
}

export function ProductVisual({ imageUrl, alt, className = '' }: ProductVisualProps) {
  const [hasError, setHasError] = useState(false);

  if (imageUrl.startsWith('svg:')) {
    return (
      <div className={`w-full h-full overflow-hidden ${className}`}>
        <TextileSvgIllustration kind={imageUrl} />
      </div>
    );
  }

  if (hasError || !imageUrl) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#F4F2EE] to-[#E9E4DC] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center mb-3 text-[#0B1F3A] font-display text-lg font-semibold">
          Y
        </div>
        <p className="text-xs font-medium text-slate-600 line-clamp-2 max-w-[180px]">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
