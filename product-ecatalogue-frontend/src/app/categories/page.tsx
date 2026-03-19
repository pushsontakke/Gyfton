'use client';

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
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCategories } from '@/hooks';
import { Header, Footer } from '@/components/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { Category } from '@/types';

// Icon mapping for categories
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
const categoryColors: Record<string, { color: string; bgColor: string; hoverBg: string }> = {
  watches: { color: 'text-blue-600', bgColor: 'bg-blue-50', hoverBg: 'hover:bg-blue-100' },
  clocks: { color: 'text-purple-600', bgColor: 'bg-purple-50', hoverBg: 'hover:bg-purple-100' },
  apparel: { color: 'text-pink-600', bgColor: 'bg-pink-50', hoverBg: 'hover:bg-pink-100' },
  bags: { color: 'text-teal-600', bgColor: 'bg-teal-50', hoverBg: 'hover:bg-teal-100' },
  footwear: { color: 'text-red-600', bgColor: 'bg-red-50', hoverBg: 'hover:bg-red-100' },
  electronics: { color: 'text-indigo-600', bgColor: 'bg-indigo-50', hoverBg: 'hover:bg-indigo-100' },
  drinkware: { color: 'text-orange-600', bgColor: 'bg-orange-50', hoverBg: 'hover:bg-orange-100' },
  leather: { color: 'text-amber-700', bgColor: 'bg-amber-50', hoverBg: 'hover:bg-amber-100' },
  hampers: { color: 'text-rose-600', bgColor: 'bg-rose-50', hoverBg: 'hover:bg-rose-100' },
  tech: { color: 'text-cyan-600', bgColor: 'bg-cyan-50', hoverBg: 'hover:bg-cyan-100' },
  'tech-accessories': { color: 'text-cyan-600', bgColor: 'bg-cyan-50', hoverBg: 'hover:bg-cyan-100' },
  default: { color: 'text-neutral-600', bgColor: 'bg-neutral-100', hoverBg: 'hover:bg-neutral-200' },
};

function getCategoryIcon(slug: string): React.ElementType {
  return categoryIcons[slug] || categoryIcons.default;
}

function getCategoryColors(slug: string) {
  return categoryColors[slug] || categoryColors.default;
}

// Loading skeleton
function CategoriesPageSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-6 border border-neutral-200">
          <Skeleton className="w-16 h-16 rounded-2xl mb-4" />
          <Skeleton className="h-6 w-32 mb-2" />
          <Skeleton className="h-4 w-full mb-4" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

// Category card component
function CategoryCard({ category }: { category: Category }) {
  const Icon = getCategoryIcon(category.slug);
  const colors = getCategoryColors(category.slug);

  return (
    <Link
      href={`/categories/${category.slug}`}
      className={cn(
        'group block bg-white rounded-2xl p-6 border border-neutral-200 transition-all duration-300',
        'hover:shadow-lg hover:border-primary-200 hover:-translate-y-1'
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          'w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110',
          colors.bgColor
        )}
      >
        {category.image ? (
          <Image
            src={category.image}
            alt={category.name}
            width={40}
            height={40}
            className="w-10 h-10 object-contain"
          />
        ) : (
          <Icon className={cn('w-8 h-8', colors.color)} />
        )}
      </div>

      {/* Name */}
      <h3 className="text-lg font-semibold text-neutral-800 mb-2 group-hover:text-primary-600 transition-colors">
        {category.name}
      </h3>

      {/* Description */}
      {category.description && (
        <p className="text-sm text-neutral-500 mb-4 line-clamp-2">
          {category.description}
        </p>
      )}

      {/* Product count & Arrow */}
      {/* <div className="flex items-center justify-between">
        <span className="text-sm text-neutral-400">
          {category.product_count} {category.product_count === 1 ? 'product' : 'products'}
        </span>
        <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
      </div> */}
    </Link>
  );
}

export default function CategoriesPage() {
  const { data: categories, isLoading, isError, refetch } = useCategories();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-neutral-50">
        {/* Page Header */}
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-neutral-800 mb-2">
              All Categories
            </h1>
            <p className="text-neutral-500 text-lg">
              Browse our product categories for corporate gifting
            </p>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {/* Loading State */}
          {isLoading && <CategoriesPageSkeleton />}

          {/* Error State */}
          {isError && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <AlertCircle className="w-16 h-16 text-neutral-300 mb-4" />
              <h3 className="text-xl font-semibold text-neutral-700 mb-2">
                Failed to load categories
              </h3>
              <p className="text-neutral-500 mb-6">
                Please check your connection and try again.
              </p>
              <Button onClick={() => refetch()} variant="default">
                Try Again
              </Button>
            </div>
          )}

          {/* Categories Grid */}
          {!isLoading && !isError && categories && (
            <>
              {categories.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {categories.map((category) => (
                    <CategoryCard key={category.id} category={category} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ShoppingBag className="w-16 h-16 text-neutral-300 mb-4" />
                  <h3 className="text-xl font-semibold text-neutral-700 mb-2">
                    No categories yet
                  </h3>
                  <p className="text-neutral-500">
                    Categories will appear here once added.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
