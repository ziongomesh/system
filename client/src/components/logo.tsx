interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = "", size = 32 }: LogoProps) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 40 40" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background circle */}
      <circle cx="20" cy="20" r="18" fill="url(#gradient)" stroke="#2563eb" strokeWidth="2"/>
      
      {/* Database icon */}
      <ellipse cx="20" cy="14" rx="8" ry="3" fill="white" opacity="0.9"/>
      <ellipse cx="20" cy="20" rx="8" ry="3" fill="white" opacity="0.7"/>
      <ellipse cx="20" cy="26" rx="8" ry="3" fill="white" opacity="0.5"/>
      
      {/* Data connection lines */}
      <rect x="12" y="14" width="16" height="1" fill="white" opacity="0.8"/>
      <rect x="12" y="20" width="16" height="1" fill="white" opacity="0.8"/>
      <rect x="12" y="26" width="16" height="1" fill="white" opacity="0.8"/>
      
      {/* Data points */}
      <circle cx="15" cy="17" r="1" fill="#3b82f6"/>
      <circle cx="20" cy="17" r="1" fill="#3b82f6"/>
      <circle cx="25" cy="17" r="1" fill="#3b82f6"/>
      
      <circle cx="16" cy="23" r="1" fill="#1d4ed8"/>
      <circle cx="22" cy="23" r="1" fill="#1d4ed8"/>
      <circle cx="24" cy="23" r="1" fill="#1d4ed8"/>
      
      <defs>
        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6"/>
          <stop offset="100%" stopColor="#1d4ed8"/>
        </linearGradient>
      </defs>
    </svg>
  );
}