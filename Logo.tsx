
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = 48 }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Outer Circle */}
        <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="2" />
        {/* Dashed Inner Circle */}
        <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2" />
        
        {/* AK Stylized Text */}
        <path
          d="M25 60 L45 25 L55 25 L35 60 Z M45 45 L75 25 L80 30 L50 50 Z M55 45 L75 60 L70 65 L50 50 Z"
          fill="currentColor"
        />
        
        {/* Text Area Placeholder - Conceptual */}
        <text
          x="50"
          y="75"
          textAnchor="middle"
          fill="currentColor"
          style={{ fontSize: '8px', fontWeight: 'bold', fontFamily: 'Arial' }}
        >
          SPORTS &
        </text>
        <text
          x="50"
          y="85"
          textAnchor="middle"
          fill="currentColor"
          style={{ fontSize: '8px', fontWeight: 'bold', fontFamily: 'Arial' }}
        >
          STATIONERS
        </text>
      </svg>
    </div>
  );
};

export default Logo;
