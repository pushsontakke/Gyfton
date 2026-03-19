'use client';

import { cn } from '@/lib/utils';
import { Gift } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
  submessage?: string;
  fullScreen?: boolean;
  className?: string;
}

/**
 * Minimalist loading screen with animated logo
 * Use for page transitions, post-login, post-registration, etc.
 */
export function LoadingScreen({
  message = 'Loading...',
  submessage,
  fullScreen = true,
  className,
}: LoadingScreenProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center bg-white',
        fullScreen ? 'fixed inset-0 z-50' : 'w-full h-full min-h-[400px]',
        className
      )}
    >
      {/* Animated Logo */}
      <div className="relative mb-8">
        {/* Outer ring - pulse animation */}
        <div className="absolute inset-0 w-20 h-20 rounded-full bg-primary-100 animate-ping opacity-20" />
        
        {/* Inner circle with logo */}
        <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg animate-pulse">
          <Gift className="w-10 h-10 text-white" />
        </div>
      </div>

      {/* Loading dots */}
      <div className="flex gap-1.5 mb-6">
        <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce [animation-delay:-0.3s]" />
        <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce [animation-delay:-0.15s]" />
        <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce" />
      </div>

      {/* Message */}
      <p className="text-lg font-medium text-neutral-700">{message}</p>
      
      {/* Submessage */}
      {submessage && (
        <p className="text-sm text-neutral-500 mt-1">{submessage}</p>
      )}
    </div>
  );
}

/**
 * Inline loading spinner for buttons or small areas
 */
export function LoadingSpinner({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
  };

  return (
    <div
      className={cn(
        'rounded-full border-primary-200 border-t-primary-600 animate-spin',
        sizeClasses[size],
        className
      )}
    />
  );
}

/**
 * Page loading skeleton for content areas
 */
export function PageLoadingSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 animate-pulse">
      {/* Header skeleton */}
      <div className="h-8 bg-neutral-200 rounded-lg w-1/3 mb-4" />
      <div className="h-4 bg-neutral-100 rounded w-1/2 mb-8" />
      
      {/* Content grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-neutral-100 rounded-xl h-64" />
        ))}
      </div>
    </div>
  );
}