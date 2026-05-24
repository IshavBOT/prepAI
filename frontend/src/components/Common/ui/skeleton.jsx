import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }) {
  return <div className={cn('animate-pulse rounded-lg bg-border/50', className)} {...props} />;
}

export { Skeleton };
