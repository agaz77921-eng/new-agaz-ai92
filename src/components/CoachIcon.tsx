import React, { useId } from "react";

interface CoachIconProps {
  className?: string;
  size?: number;
}

export const CoachIcon: React.FC<CoachIconProps> = ({ className = "w-6 h-6", size }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `coach-grad-${uid}`;

  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#0E7490" />
        </linearGradient>
      </defs>
      {/* Rounded chat bubble with tail */}
      <path
        d="M6.5 7.5C6.5 5.567 8.067 4 10 4H22C24.761 4 27 6.239 27 9V18.5C27 21.261 24.761 23.5 22 23.5H13.6L8.2 27.6C7.54 28.1 6.6 27.63 6.6 26.8V23.35C5.64 22.45 5 21.17 5 19.75V9C5 8.172 5.672 7.5 6.5 7.5Z"
        fill={`url(#${gradId})`}
      />
      {/* Small 4-point spark inside the bubble */}
      <path
        d="M16 9.5L17.35 12.65L20.5 14L17.35 15.35L16 18.5L14.65 15.35L11.5 14L14.65 12.65L16 9.5Z"
        fill="#FFFFFF"
      />
      {/* Coral #FB7185 accent dot */}
      <circle cx="25.5" cy="6.5" r="3.2" fill="#FB7185" stroke="#0A0C10" strokeWidth="1.2" />
    </svg>
  );
};
