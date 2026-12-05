import React from 'react';

interface NarungLogoProps {
  className?: string;
  color?: string;
  innerColor?: string;
  variant?: 'mark' | 'badge';
}

/**
 * Geometric vector rendering of the Narung Coffee & Eatery fingerprint + coffee bean mark
 * matching the official brand emblem.
 */
export const NarungLogo: React.FC<NarungLogoProps> = ({
  className = 'w-8 h-8',
  color = 'currentColor',
  innerColor = '#0038A8',
  variant = 'mark',
}) => {
  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center justify-center bg-[#0038A8] overflow-hidden ${className}`}>
        <img
          src="/assets/aistudio/image_f8c17c45.png"
          alt="Narung Coffee & Eatery logo"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer fingerprint arcs */}
      <path
        d="M18 50C18 28 32 14 50 14C68 14 82 28 82 50"
        stroke={color}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M12 66C11 40 24 22 44 19"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M88 64C89 44 82 29 70 22"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Mid fingerprint ridges */}
      <path
        d="M25 78C20 62 24 31 50 28C72 26 78 52 72 72"
        stroke={color}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d="M33 88C27 72 30 42 50 40C66 38 69 62 63 78"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Bottom swirling fingerprint lines */}
      <path
        d="M24 94C35 106 60 108 75 94"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M36 96C46 100 58 98 67 88"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M42 84C48 88 55 86 60 80"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Central Coffee Bean */}
      <ellipse cx="50" cy="59" rx="10" ry="13.5" fill={color} />
      <path
        d="M46.5 47.5C44.5 54 55.5 62 53 70.5"
        stroke={innerColor}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
};
