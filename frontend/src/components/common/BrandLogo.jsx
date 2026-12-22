import React from 'react';
import { useSettings } from '../../context/SettingsContext';

export default function BrandLogo({ size = 'md', showText = true, textClassName = '', className = '' }) {
  const { storeName, tagline, logoUrl } = useSettings();

  const sizeClasses = {
    sm: 'w-8 h-8 rounded-xl text-base',
    md: 'w-11 h-11 rounded-2xl text-xl',
    lg: 'w-16 h-16 rounded-3xl text-3xl',
  };

  const titleSizes = {
    sm: 'text-base font-bold',
    md: 'text-xl sm:text-2xl font-bold',
    lg: 'text-2xl sm:text-3xl font-bold',
  };

  return (
    <div className={`flex items-center gap-3 shrink-0 ${className}`}>
      {/* Logo Graphic or Image */}
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={storeName}
          className={`${sizeClasses[size] || 'w-11 h-11 rounded-2xl'} object-contain object-center shadow-soft border border-cream-200/80 bg-white p-0.5`}
          onError={(e) => {
            // Graceful fallback to CSS icon if image fails
            e.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        <div
          className={`${sizeClasses[size] || 'w-11 h-11 rounded-2xl'
            } bg-millet-700 flex items-center justify-center text-white shadow-soft relative overflow-hidden group shrink-0 border border-millet-600/30`}
        >
          {/* Subtle golden millet decorative SVG */}
          <svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full p-1.5"
          >
            <circle cx="20" cy="20" r="18" stroke="#E0A526" strokeWidth="1.5" strokeDasharray="3 2" />
            <path
              d="M20 7C20 7 24 13 24 19C24 23.5 21.5 27 20 31C18.5 27 16 23.5 16 19C16 13 20 7 20 7Z"
              fill="#E0A526"
            />
            <path
              d="M20 12C20 12 26 15 27 19C27.5 21 26 23 24 23C21 23 20.5 17 20 12Z"
              fill="#FAF6EE"
            />
            <path
              d="M20 12C20 12 14 15 13 19C12.5 21 14 23 16 23C19 23 19.5 17 20 12Z"
              fill="#FAF6EE"
            />
            <circle cx="20" cy="25" r="2.5" fill="#FAF6EE" />
          </svg>
        </div>
      )}

      {/* Brand Text */}
      {showText && (
        <div className="min-w-0">
          <span
            className={`font-serif text-brown-800 tracking-tight leading-none block truncate ${titleSizes[size] || 'text-xl'
              } ${textClassName}`}
          >
            {storeName}
          </span>
          <span className="text-[10px] tracking-widest text-millet-700 font-semibold uppercase block pt-0.5 truncate">
            {tagline ? tagline.split('.')[0] : 'Pure • Natural Laddus'}
          </span>
        </div>
      )}
    </div>
  );
}
