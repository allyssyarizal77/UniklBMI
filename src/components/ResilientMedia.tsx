import React, { useState } from 'react';
import { ASSET_URLS } from '../data/initialData';

export const UniKLCrestImage: React.FC<{ className?: string }> = ({ className = 'w-10 h-10 rounded-xl' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-primary-fixed/70 dark:bg-primary-container/50 flex items-center justify-center border border-outline-variant/40 shrink-0`}
        aria-label="UniKL BMI Emblem"
      >
        <svg viewBox="0 0 40 40" className="w-7 h-7 text-primary dark:text-inverse-primary" fill="none">
          <path
            d="M20 4L33 9.5V19.5C33 27.6 27.4 34.4 20 36.5C12.6 34.4 7 27.6 7 19.5V9.5L20 4Z"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path d="M13 18H17L19 13L21.5 25L23.5 18H27" stroke="#006A6A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={ASSET_URLS.logo}
      alt="UniKL BMI Engineering LMS Crest"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover border border-outline-variant/40 shrink-0`}
    />
  );
};

export const LecturerAvatar: React.FC<{ className?: string }> = ({ className = 'w-8 h-8 rounded-full' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-primary-container text-on-primary flex items-center justify-center font-semibold text-xs border border-outline-variant/60 shrink-0`}
        aria-label="Lecturer Aina"
      >
        AI
      </div>
    );
  }

  return (
    <img
      src={ASSET_URLS.avatarAina}
      alt="Lecturer Aina"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover border border-outline-variant/60 shrink-0`}
    />
  );
};

export const TheveninSchematicImage: React.FC<{ src?: string; className?: string }> = ({
  src = ASSET_URLS.theveninCircuitDiagram,
  className = 'w-full h-48 sm:h-56 lg:h-64 object-contain rounded-lg',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-full h-48 sm:h-56 lg:h-64 rounded-lg bg-white dark:bg-surface-container-low flex items-center justify-center p-4">
        <svg viewBox="0 0 560 220" className="w-full h-full max-w-lg" fill="none" aria-label="Thevenin equivalent resistance schematic with R1 = 4.7 kOhm and R2 = 10 kOhm">
          {/* Frame wires */}
          <path d="M90 65 H170" stroke="#002764" strokeWidth="3" strokeLinecap="round" />
          {/* R1 resistor */}
          <path d="M170 65 L180 50 L195 80 L210 50 L225 80 L240 50 L255 80 L265 65" stroke="#002764" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <text x="218" y="36" textAnchor="middle" fill="#002764" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            R1 = 4.7 kΩ
          </text>
          {/* Top branch to terminal A */}
          <path d="M265 65 H435" stroke="#002764" strokeWidth="3" strokeLinecap="round" />
          {/* R2 parallel vertical branch */}
          <path d="M335 65 V90 L320 98 L350 112 L320 126 L350 140 L320 154 L335 162 V180" stroke="#002764" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <text x="275" y="132" textAnchor="end" fill="#002764" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            R2 = 10 kΩ
          </text>
          {/* Left deactivated voltage source return */}
          <path d="M90 65 V180 H435" stroke="#002764" strokeWidth="3" strokeLinecap="round" />
          <circle cx="90" cy="122" r="18" fill="#f7f9fc" stroke="#006A6A" strokeWidth="2.5" />
          <path d="M90 104 V140" stroke="#006A6A" strokeWidth="2.5" />
          <text x="90" y="160" textAnchor="middle" fill="#434651" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Source Shorted
          </text>
          {/* Output terminals A & B */}
          <circle cx="442" cy="65" r="7" fill="#ffffff" stroke="#006A6A" strokeWidth="3" />
          <text x="462" y="70" fill="#006A6A" fontSize="17" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            A
          </text>
          <circle cx="442" cy="180" r="7" fill="#ffffff" stroke="#006A6A" strokeWidth="3" />
          <text x="462" y="185" fill="#006A6A" fontSize="17" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            B
          </text>
          {/* R_th measurement arrow */}
          <path d="M475 95 C490 112 490 135 475 152" stroke="#0b3c8c" strokeWidth="2" strokeDasharray="4 3" />
          <text x="504" y="128" fill="#0b3c8c" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            R_th
          </text>
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt="Thevenin equivalent resistance schematic with R1 = 4.7 kΩ and R2 = 10 kΩ across terminals A and B"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
