import { useState } from 'react';
import { cn } from '@/lib/utils';
import { getInitials } from '@/utils/formatters';

interface UserAvatarProps {
  fullName: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-20 w-20 text-xl',
} as const;

export function UserAvatar({
  fullName,
  avatarUrl,
  size = 'md',
  className,
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={fullName}
        onError={() => setImgFailed(true)}
        className={cn(
          'shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover',
          SIZE_CLASSES[size],
          className
        )}
        loading="lazy"
      />
    );
  }

  return (
    <div
      aria-label={fullName}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700',
        SIZE_CLASSES[size],
        className
      )}
    >
      {getInitials(fullName)}
    </div>
  );
}
