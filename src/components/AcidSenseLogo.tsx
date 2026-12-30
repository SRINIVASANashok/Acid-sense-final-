interface AcidSenseLogoProps {
  size?: number;
  className?: string;
}

/**
 * Original scientific droplet logo mark for AcidSense.
 * Combines a calibrated precision flask-droplet silhouette with an internal meniscus wave and pH tick.
 */
export function AcidSenseLogoMark({ size = 28, className = '' }: AcidSenseLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#101E30" />
      <path
        d="M18 6.5C18 6.5 9.2 17.2 9.2 22.6C9.2 27.46 13.14 31.4 18 31.4C22.86 31.4 26.8 27.46 26.8 22.6C26.8 17.2 18 6.5 18 6.5Z"
        stroke="#24C6A5"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M11.6 22.8C13.6 21.1 15.8 21.1 18 22.8C20.2 24.5 22.4 24.5 24.4 22.8V22.9C24.4 26.43 21.53 29.3 18 29.3C14.47 29.3 11.6 26.43 11.6 22.9V22.8Z"
        fill="#24C6A5"
      />
      <path
        d="M13.5 22.2C14.9 21.2 16.4 21.2 18 22.2"
        stroke="#A7F3D0"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line x1="20.8" y1="16.4" x2="23.4" y2="16.4" stroke="#6686D9" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="22.1" y1="19.2" x2="24.2" y2="19.2" stroke="#6686D9" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
