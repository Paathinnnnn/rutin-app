import { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';
import { AVATAR_ACCENTS, type AvatarAccentId } from '../../features/profile/types';
import { getInitials, isValidAvatarUrl } from '../../features/profile/storage';

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  accent?: AvatarAccentId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-24 w-24 sm:h-28 sm:w-28 text-2xl sm:text-3xl',
};

/**
 * Reusable circular avatar supporting safe uploaded photos with graceful
 * gradient-initials fallback if no image is set or loading fails.
 */
export function UserAvatar({
  src,
  name,
  email,
  accent = 'blue',
  size = 'md',
  className,
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const safeSrc = src && isValidAvatarUrl(src) && !imgFailed ? src : null;
  const accentDef = AVATAR_ACCENTS.find((a) => a.id === accent) ?? AVATAR_ACCENTS[0];
  const initials = getInitials(name, email);

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold text-white select-none bg-gradient-to-br',
        accentDef.className,
        SIZE_CLASSES[size],
        className
      )}
    >
      {safeSrc ? (
        <img
          src={safeSrc}
          alt={name ? `Avatar ${name}` : 'User avatar'}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}
