'use client';

import { use } from 'react';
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
  ChevronRight,
  AlertCircle,
  Filter,
  SortAsc,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCategory, useProductsByCategory } from '@/hooks';
import { Header, Footer } from '@/components/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Category, Product } from '@/types';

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

function getCategoryIcon(slug: string): React.ElementType {
  return categoryIcons[slug] || categoryIcons.default;
}

// Format currency
function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(num);
}

// Get product price (simple price first, fallback to price_tiers)
function getProductPrice(product: Product): number | null {
  // Use simple price field first
  if (product.price) {
    return parseFloat(product.price);
  }
  
  // Fallback to price_tiers if available
  if (product.price_tiers && product.price_tiers.length > 0) {
    const sorted = [...product.price_tiers].sort((a, b) => a.min_qty - b.min_qty);
    return parseFloat(sorted[0]?.unit_price) || null;
  }
  
  return null;
}

// Get product image URL (handles different API field names)
function getProductImage(product: Product): string | null {
  return product.primary_image_url || product.primary_image || null;
}

// Loading skeleton for products
function ProductsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
          <Skeleton className="aspect-square" />
          <div className="p-4">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-5 w-full mb-2" />
            <Skeleton className="h-4 w-24 mb-4" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Product card component
function ProductCard({ product }: { product: Product }) {
  const price = getProductPrice(product);
  const imageUrl = getProductImage(product);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group bg-white rounded-xl border border-neutral-200 overflow-hidden hover:shadow-lg hover:border-primary-200 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-square bg-neutral-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
              <Gift className="w-10 h-10 text-primary-600" />
            </div>
          </div>
        )}

        {/* Status badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.status === 'published' && product.is_in_stock && (
            <Badge variant="success" className="text-xs">In Stock</Badge>
          )}
          {!product.is_in_stock && (
            <Badge variant="secondary" className="text-xs">Out of Stock</Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        <p className="text-xs text-neutral-500 mb-1">{product.category_name}</p>

        {/* Title */}
        <h3 className="font-semibold text-neutral-800 group-hover:text-primary-600 transition-colors line-clamp-2 mb-2">
          {product.title}
        </h3>

        {/* Price & MOQ */}
        <div className="flex items-center justify-between mb-4">
          {price ? (
            <span className="text-lg font-bold text-neutral-900">
              {formatCurrency(price)}
            </span>
          ) : (
            <span className="text-sm text-neutral-500">Price on request</span>
          )}
          <span className="text-xs text-neutral-400 bg-neutral-100 px-2 py-1 rounded">
            MOQ: {product.moq}
          </span>
        </div>

        {/* CTA */}
        <Button variant="outline" size="sm" className="w-full">
          View Details
        </Button>
      </div>
    </Link>
  );
}

interface CategoryDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function CategoryDetailPage({ params }: CategoryDetailPageProps) {
  const { slug } = use(params);
  const { data: category, isLoading: categoryLoading, isError: categoryError } = useCategory(slug);
  const { data: productsData, isLoading: productsLoading, isError: productsError } = useProductsByCategory(slug);

  const Icon = getCategoryIcon(slug);
  const isLoading = categoryLoading || productsLoading;
  const isError = categoryError || productsError;
  const products = productsData?.results || [];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-neutral-50">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <nav className="flex items-center gap-2 text-sm">
              <Link href="/" className="text-neutral-500 hover:text-primary-600">
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
              <Link href="/categories" className="text-neutral-500 hover:text-primary-600">
                Categories
              </Link>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
              <span className="text-neutral-800 font-medium">
                {categoryLoading ? <Skeleton className="h-4 w-20 inline-block" /> : category?.name || slug}
              </span>
            </nav>
          </div>
        </div>

        {/* Category Header */}
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            <div className="flex items-start gap-6">
              {/* Icon */}
              <div className="w-20 h-20 rounded-2xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                {categoryLoading ? (
                  <Skeleton className="w-10 h-10 rounded" />
                ) : category?.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    width={48}
                    height={48}
                    className="w-12 h-12 object-contain"
                  />
                ) : (
                  <Icon className="w-10 h-10 text-primary-600" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                {categoryLoading ? (
                  <>
                    <Skeleton className="h-8 w-48 mb-2" />
                    <Skeleton className="h-5 w-full max-w-md" />
                  </>
                ) : (
                  <>
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-neutral-800 mb-2">
                      {category?.name}
                    </h1>
                    {category?.description && (
                      <p className="text-neutral-500 text-lg max-w-2xl">
                        {category.description}
                      </p>
                    )}
                    <p className="text-sm text-neutral-400 mt-2">
                      {category?.product_count || products.length} products
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Products Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {/* Filters Bar (placeholder for future) */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-neutral-600">
              {productsLoading ? (
                <Skeleton className="h-5 w-32 inline-block" />
              ) : (
                `Showing ${products.length} products`
              )}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled>
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm" disabled>
                <SortAsc className="w-4 h-4 mr-2" />
                Sort
              </Button>
            </div>
          </div>

          {/* Loading State */}
          {productsLoading && <ProductsSkeleton />}

          {/* Error State */}
          {isError && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <AlertCircle className="w-16 h-16 text-neutral-300 mb-4" />
              <h3 className="text-xl font-semibold text-neutral-700 mb-2">
                Failed to load products
              </h3>
              <p className="text-neutral-500 mb-6">
                Please check your connection and try again.
              </p>
              <Button onClick={() => window.location.reload()} variant="default">
                Try Again
              </Button>
            </div>
          )}

          {/* Products Grid */}
          {!productsLoading && !isError && (
            <>
              {products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ShoppingBag className="w-16 h-16 text-neutral-300 mb-4" />
                  <h3 className="text-xl font-semibold text-neutral-700 mb-2">
                    No products in this category
                  </h3>
                  <p className="text-neutral-500 mb-6">
                    Products will appear here once added to this category.
                  </p>
                  <Button asChild variant="outline">
                    <Link href="/categories">Browse Other Categories</Link>
                  </Button>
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