import React from 'react';
import type { ImplantFlashcard } from '../types/implant';

interface ClinicalIconProps {
  type: ImplantFlashcard['iconType'];
  className?: string;
}

export const ClinicalIcon: React.FC<ClinicalIconProps> = ({ type, className = 'w-10 h-10' }) => {
  switch (type) {
    case 'pilot':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="20" y="4" width="8" height="10" rx="1.5" stroke="#DBEAFE" strokeWidth="2" />
          <rect x="22" y="14" width="4" height="24" fill="#1E2229" stroke="#DBEAFE" strokeWidth="2" />
          <line x1="21" y1="22" x2="27" y2="22" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="21" y1="28" x2="27" y2="28" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M22 38L24 44L26 38H22Z" fill="#6EE7B7" />
        </svg>
      );
    case 'twist':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="19" y="4" width="10" height="9" rx="1.5" stroke="#DBEAFE" strokeWidth="2" />
          <path d="M20 13H28V36L24 44L20 36V13Z" fill="#1E2229" stroke="#DBEAFE" strokeWidth="2" />
          <path d="M20 19L28 23M20 25L28 29M20 31L28 35" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'countersink':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="21" y="4" width="6" height="14" rx="1" stroke="#DBEAFE" strokeWidth="2" />
          <path d="M14 18H34L28 32H20L14 18Z" fill="#1E2229" stroke="#DBEAFE" strokeWidth="2" />
          <rect x="22" y="32" width="4" height="10" fill="#FFFFFF" />
        </svg>
      );
    case 'gauge':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="11" r="6" stroke="#6EE7B7" strokeWidth="2" />
          <line x1="24" y1="17" x2="24" y2="43" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="20" y1="24" x2="28" y2="24" stroke="#DBEAFE" strokeWidth="2" />
          <line x1="20" y1="30" x2="28" y2="30" stroke="#DBEAFE" strokeWidth="2" />
          <line x1="20" y1="36" x2="28" y2="36" stroke="#DBEAFE" strokeWidth="2" />
        </svg>
      );
    case 'wrench':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="15" cy="17" r="8" stroke="#DBEAFE" strokeWidth="2.2" />
          <circle cx="15" cy="17" r="3" fill="#6EE7B7" />
          <path d="M21 22L38 39" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <path d="M29 30L35 24" stroke="#6EE7B7" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'tap':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M16 7H32" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <rect x="22" y="7" width="4" height="11" fill="#DBEAFE" />
          <path d="M19 18H29L27 40L24 44L21 40L19 18Z" fill="#1E2229" stroke="#DBEAFE" strokeWidth="2" />
          <line x1="19" y1="23" x2="29" y2="21" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="20" y1="29" x2="28" y2="27" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="20" y1="35" x2="28" y2="33" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );
    case 'nerve':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M6 32C14 32 18 28 24 25C30 22 36 14 42 12" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <path d="M6 36C16 36 21 31 27 28C33 25 38 19 42 17" stroke="#FCA5A5" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />
          <line x1="24" y1="10" x2="24" y2="21" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 18L24 22L28 18" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'sinus':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M8 22C8 12 16 8 24 8C32 8 40 12 40 22C40 28 34 32 24 32C14 32 8 28 8 22Z" fill="#1E2229" stroke="#FCA5A5" strokeWidth="2.2" />
          <rect x="21" y="25" width="6" height="16" rx="1.5" fill="#0F3460" stroke="#DBEAFE" strokeWidth="2" />
          <path d="M16 31C20 26 28 26 32 31" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'vessel':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M10 38C15 28 22 24 28 18C32 14 36 10 40 8" stroke="#FCA5A5" strokeWidth="4" strokeLinecap="round" />
          <path d="M26 20C31 22 36 27 38 35" stroke="#FCA5A5" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="24" r="16" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 4" />
        </svg>
      );
    case 'muscle':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M8 26C12 16 20 13 28 16C34 18 39 22 41 28C35 33 27 35 19 33C13 31 10 29 8 26Z"
            fill="#DC2626"
            fillOpacity="0.35"
            stroke="#FCA5A5"
            strokeWidth="2.2"
          />
          <path d="M13 24C19 21 27 21 35 25" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M15 28C21 26 28 26 34 29" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'bone':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="10" width="32" height="28" rx="4" stroke="#FFFFFF" strokeWidth="2.2" />
          <rect x="8" y="10" width="32" height="6" rx="2" fill="#DBEAFE" fillOpacity="0.55" />
          <circle cx="17" cy="24" r="2.2" fill="#FFFFFF" fillOpacity="0.75" />
          <circle cx="26" cy="22" r="2.6" fill="#FFFFFF" fillOpacity="0.75" />
          <circle cx="32" cy="28" r="2" fill="#FFFFFF" fillOpacity="0.75" />
          <circle cx="20" cy="31" r="2.5" fill="#FFFFFF" fillOpacity="0.75" />
        </svg>
      );
  }
};
