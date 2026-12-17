/** Hand-drawn social glyphs (lucide dropped brand icons). */

interface IconProps {
  className?: string;
}

function base(className?: string) {
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,
  };
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg {...base(className)}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function YoutubeIcon({ className }: IconProps) {
  return (
    <svg {...base(className)}>
      <path d="M22 12s0-3.4-.44-5.02a2.8 2.8 0 0 0-1.97-1.98C17.96 4.6 12 4.6 12 4.6s-5.96 0-7.59.4A2.8 2.8 0 0 0 2.44 6.98C2 8.6 2 12 2 12s0 3.4.44 5.02a2.8 2.8 0 0 0 1.97 1.98c1.63.4 7.59.4 7.59.4s5.96 0 7.59-.4a2.8 2.8 0 0 0 1.97-1.98C22 15.4 22 12 22 12z" />
      <path d="m10 15.2 5.2-3.2L10 8.8z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TiktokIcon({ className }: IconProps) {
  return (
    <svg {...base(className)}>
      <path d="M14.5 3v10.9a4.4 4.4 0 1 1-3.6-4.34" />
      <path d="M14.5 3c.45 2.4 2.1 3.95 4.5 4.2" />
    </svg>
  );
}

export function LinkedinIcon({ className }: IconProps) {
  return (
    <svg {...base(className)}>
      <rect x="3" y="9" width="4" height="12" rx="0.5" />
      <circle cx="5" cy="5" r="2" />
      <path d="M11 21v-7a3.2 3.2 0 0 1 6.4 0v7" />
      <path d="M11 12.5V21" />
    </svg>
  );
}

export function XIcon({ className }: IconProps) {
  return (
    <svg {...base(className)}>
      <path
        d="M4 4l7.1 9.4L4.5 20h2.1l5.4-5.7L16.7 20H20l-7.4-9.8L18.9 4h-2.1l-5 5.3L8.3 4z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

export function socialKey(platform: string): string {
  const p = platform.toLowerCase();
  if (p.includes('instagram')) return 'instagram';
  if (p.includes('youtube')) return 'youtube';
  if (p.includes('tiktok') || p.includes('music')) return 'tiktok';
  if (p.includes('linkedin')) return 'linkedin';
  if (p.includes('twitter') || p === 'x' || p.includes('/x.com')) return 'x';
  return 'globe';
}
