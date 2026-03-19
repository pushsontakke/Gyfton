import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-md bg-neutral-200 animate-shimmer',
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
