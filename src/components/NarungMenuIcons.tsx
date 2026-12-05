import React from 'react';
import { MenuCategory } from '../data/narungData';

interface MenuCategoryIconProps {
  category: Exclude<MenuCategory, 'All'>;
  className?: string;
  accentColor?: string;
}

/**
 * Custom monoline fine-line SVG icons matching the crafted outline style
 * (steaming coffee cup, teapot, flaky croissant, and steaming eatery bowl).
 */
export const MenuCategoryIcon: React.FC<MenuCategoryIconProps> = ({
  category,
  className = 'w-7 h-7',
  accentColor = '#AEEE3A',
}) => {
  switch (category) {
    case 'Coffee':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          {/* Rising steam curls (accent stroke) */}
          <path
            d="M19 16C19 13.5 21.5 12.5 21 9.5C20.6 7.5 18.8 6.8 19.2 5"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M26 16C26 13.5 28.5 12.5 28 9.5C27.6 7.5 25.8 6.8 26.2 5"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Porcelain coffee cup body */}
          <path
            d="M11 20H33V27.5C33 33.2 28.5 37 22 37C15.5 37 11 33.2 11 27.5V20Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Cup handle */}
          <path
            d="M33 22H36C38.2 22 40 23.8 40 26C40 28.2 38.2 30 36 30H32.6"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle crema / cup rim highlight */}
          <path
            d="M14.5 24.5C14.5 28.5 16.5 31.5 19.5 33"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Saucer base */}
          <path
            d="M8 38.5C11.5 41 16.5 42 22 42C27.5 42 32.5 41 36 38.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Non-Coffee':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          {/* Teapot lid & finial */}
          <circle
            cx="24"
            cy="12.5"
            r="2.2"
            stroke={accentColor}
            strokeWidth="2"
          />
          <path
            d="M17.5 18.5C18.5 16 21 15 24 15C27 15 29.5 16 30.5 18.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Rounded teapot body */}
          <path
            d="M14 21C14 19.2 15.5 18.5 17.5 18.5H30.5C32.5 18.5 34 19.2 34 21C36.2 23.8 36.5 29.5 34 33.5C32.2 36.4 28.5 38 24 38C19.5 38 15.8 36.4 14 33.5C11.5 29.5 11.8 23.8 14 21Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Spout */}
          <path
            d="M34.5 24.5C37.5 24 40 22 41.5 19.5C42.2 18.4 43.4 19.2 42.8 20.6C41.5 24 38.8 28.5 34.8 30.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Handle */}
          <path
            d="M13.5 22.5C9.5 22 6.8 24.5 7 28C7.2 31.2 10 33.2 13.5 32.8"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Tea leaf emblem inside pot */}
          <path
            d="M21 29.5C21 26.5 24 24.5 27 25C27 28 24.5 30.5 21 29.5Z"
            stroke={accentColor}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'Pastry':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          {/* Croissant silhouette */}
          <path
            d="M8.5 30.5C7 26.5 9.2 21 14 18.2C18 15.8 22 15 24 15C26 15 30 15.8 34 18.2C38.8 21 41 26.5 39.5 30.5C38.2 33.5 34.8 34 32 32.2C29.5 30.5 27 30 24 30C21 30 18.5 30.5 16 32.2C13.2 34 9.8 33.5 8.5 30.5Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Laminated croissant layers */}
          <path
            d="M18.5 16C17.2 20.5 17.5 26 19.2 30.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M29.5 16C30.8 20.5 30.5 26 28.8 30.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12.5 19.5C11.8 23.2 12.2 27.5 14 31"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M35.5 19.5C36.2 23.2 35.8 27.5 34 31"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Warm aroma / glaze highlight (accent) */}
          <path
            d="M22.5 10.5C23 8.8 24.8 8 25.5 6.5"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13 38.5H35"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Eatery':
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-hidden="true"
        >
          {/* Rising steam accents */}
          <path
            d="M18.5 16.5C18.5 14.5 20.5 13.5 20 11"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M24 15.5C24 13.5 26 12.5 25.5 10"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M29.5 16.5C29.5 14.5 31.5 13.5 31 11"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Deep ceramic eatery bowl */}
          <path
            d="M9 23H39C39 31.5 32.8 37.5 24 37.5C15.2 37.5 9 31.5 9 23Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Bowl foot ring */}
          <path
            d="M17.5 37.5L16.5 40.5H31.5L30.5 37.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Chopsticks / fork accent resting cleanly */}
          <path
            d="M31 20L40.5 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M34 21.5L42 16"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};
