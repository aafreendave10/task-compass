import React from 'react';

export default function Logo({ className = "w-8 h-8" }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 32 32" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Yellow Badge Background */}
      <rect width="32" height="32" rx="8" fill="#FACC15" />

      {/* Top Lead Arrow: Crimson Red */}
      <path 
        d="M16 6L25 15L21 15L16 10L11 15L7 15L16 6Z" 
        fill="#881337" 
      />

      {/* Bottom Accent Arrow: Sky Blue / Cyan */}
      <path 
        d="M16 13.5L25 22.5L21 22.5L16 17.5L11 22.5L7 22.5L16 13.5Z" 
        fill="#0284C7" 
      />
    </svg>
  );
}
