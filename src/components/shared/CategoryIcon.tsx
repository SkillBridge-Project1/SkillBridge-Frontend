import {
  Briefcase,
  Camera,
  Code2,
  GraduationCap,
  Languages,
  LayoutTemplate,
  Megaphone,
  Music,
  Palette,
  Sparkles,
  Video,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryIconProps {
  icon: string;
  className?: string;
}

export function CategoryIcon({ icon, className }: CategoryIconProps) {
  const iconClass = cn('h-5 w-5', className);

  switch (icon) {
    case 'code':
      return <Code2 className={iconClass} />;
    case 'palette':
      return <Palette className={iconClass} />;
    case 'layout':
      return <LayoutTemplate className={iconClass} />;
    case 'languages':
      return <Languages className={iconClass} />;
    case 'megaphone':
      return <Megaphone className={iconClass} />;
    case 'video':
      return <Video className={iconClass} />;
    case 'camera':
      return <Camera className={iconClass} />;
    case 'briefcase':
      return <Briefcase className={iconClass} />;
    case 'music':
      return <Music className={iconClass} />;
    case 'graduation-cap':
      return <GraduationCap className={iconClass} />;
    default:
      return <Sparkles className={iconClass} />;
  }
}
