'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShoppingBag,
  Watch,
  Clock,
  Shirt,
  Briefcase,
  Footprints,
  Cpu,
  Coffee,
  Wallet,
  Gift,
  Smartphone,
  MoreHorizontal,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCategories } from '@/hooks';
import { Skeleton } from '@/components/ui/skeleton';
import type { Category } from '@/types';

// Icon mapping for categories (fallback icons based on slug/name)
const categoryIcons: Record<string, React.ElementType> = {
  watches: Watch,
  clocks: Clock,
  apparel: Shirt,
  bags: Briefcase,
  footwear: Footprints,
  electronics: Cpu,
  drinkware: Coffee,
  leather: Wallet,
  hampers: Gift,
  tech: Smartphone,
  'tech-accessories': Smartphone,
  default: ShoppingBag,
};

// Color mapping for categories
const categoryColors: Record<string, { color: string; bgColor: string }> = {
  watches: { color: 'text-blue-600', bgColor: 'bg-blue-50 hover:bg-blue-100' },
  clocks: { color: 'text-purple-600', bgColor: 'bg-purple-50 hover:bg-purple-100' },
  apparel: { color: 'text-pink-600', bgColor: 'bg-pink-50 hover:bg-pink-100' },
  bags: { color: 'text-teal-600', bgColor: 'bg-teal-50 hover:bg-teal-100' },
  footwear: { color: 'text-red-600', bgColor: 'bg-red-50 hover:bg-red-100' },
  electronics: { color: 'text-indigo-600', bgColor: 'bg-indigo-50 hover:bg-indigo-100' },
  drinkware: { color: 'text-orange-600', bgColor: 'bg-orange-50 hover:bg-orange-100' },
  leather: { color: 'text-amber-700', bgColor: 'bg-amber-50 hover:bg-amber-100' },
  hampers: { color: 'text-rose-600', bgColor: 'bg-rose-50 hover:bg-rose-100' },
  tech: { color: 'text-cyan-600', bgColor: 'bg-cyan-50 hover:bg-cyan-100' },
  'tech-accessories': { color: 'text-cyan-600', bgColor: 'bg-cyan-50 hover:bg-cyan-100' },
  default: { color: 'text-neutral-600', bgColor: 'bg-neutral-100 hover:bg-neutral-200' },
};

function getCategoryIcon(slug: string): React.ElementType {
  return categoryIcons[slug] || categoryIcons.default;
}

function getCategoryColors(slug: string): { color: string; bgColor: string } {
  return categoryColors[slug] || categoryColors.default;
}

// Loading skeleton
function CategoriesSkeleton() {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-3 md:gap-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-2">
          <Skeleton className="w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 rounded-2xl" />
          <Skeleton className="w-12 h-3" />
        </div>
      ))}
    </div>
  );
}

// Error state
function CategoriesError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <AlertCircle className="w-12 h-12 text-neutral-400 mb-4" />
      <p className="text-neutral-600 mb-4">Failed to load categories</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}

// Category item component
function CategoryItem({
  category,
  isActive,
  onClick,
}: {
  category: Category;
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = getCategoryIcon(category.slug);
  const colors = getCategoryColors(category.slug);

  return (
    <Link
      href={`/categories/${category.slug}`}
      onClick={onClick}
      className="group flex flex-col items-center gap-2"
    >
      {/* Icon Container */}
      <div
        className={cn(
          'relative w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 rounded-2xl flex items-center justify-center transition-all duration-300',
          colors.bgColor,
          isActive && 'ring-2 ring-primary-500 ring-offset-2'
        )}
      >
        {/* If category has image, show it; otherwise show icon */}
        {category.image ? (
          <Image
            src={category.image}
            alt={category.name}
            width={48}
            height={48}
            className="w-8 h-8 md:w-10 md:h-10 object-contain"
          />
        ) : (
          <Icon
            className={cn(
              'w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 transition-transform group-hover:scale-110',
              colors.color
            )}
          />
        )}
      </div>

      {/* Label */}
      <span
        className={cn(
          'text-xs md:text-sm text-center font-medium transition-colors line-clamp-1',
          isActive ? 'text-primary-600' : 'text-neutral-600 group-hover:text-neutral-800'
        )}
      >
        {category.name}
      </span>

      {/* Product count badge */}
      {/* {category.product_count > 0 && (
        <span className="text-[10px] text-neutral-400">
          {category.product_count} products
        </span>
      )} */}

      {/* Active Indicator */}
      {isActive && (
        <div className="w-8 h-0.5 bg-primary-600 rounded-full" />
      )}
    </Link>
  );
}

export function CategoriesSection() {
  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);
  const { data: categories, isLoading, isError, refetch } = useCategories();

  // Show only first 11 categories + "More" button if more than 11
  const displayCategories = categories?.slice(0, 11) || [];
  const hasMore = (categories?.length || 0) > 11;

  return (
    <section className="py-8 md:py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-6 md:mb-8">
          <h2 className="text-xl md:text-2xl font-display font-semibold text-neutral-800">
            Products For Every{' '}
            <span className="text-primary-600">Category</span>
          </h2>
        </div>

        {/* Loading State */}
        {isLoading && <CategoriesSkeleton />}

        {/* Error State */}
        {isError && <CategoriesError onRetry={() => refetch()} />}

        {/* Categories Grid */}
        {!isLoading && !isError && categories && (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-3 md:gap-4">
            {displayCategories.map((category) => (
              <CategoryItem
                key={category.id}
                category={category}
                isActive={activeCategory === category.id}
                onClick={() => setActiveCategory(category.id)}
              />
            ))}

            {/* "More" button if there are more categories */}
            {hasMore && (
              <Link
                href="/categories"
                className="group flex flex-col items-center gap-2"
              >
                <div
                  className={cn(
                    'relative w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 rounded-2xl flex items-center justify-center transition-all duration-300',
                    'bg-neutral-100 hover:bg-neutral-200'
                  )}
                >
                  <MoreHorizontal className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-neutral-600 transition-transform group-hover:scale-110" />
                </div>
                <span className="text-xs md:text-sm text-center font-medium text-neutral-600 group-hover:text-neutral-800">
                  More
                </span>
              </Link>
            )}

            {/* Empty state */}
            {categories.length === 0 && (
              <div className="col-span-full text-center py-8 text-neutral-500">
                No categories available
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
