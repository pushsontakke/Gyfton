'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Heart, ArrowRight, Gift, AlertCircle } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useProducts } from '@/hooks';
import { useCartStore } from '@/stores';
import { toast } from 'sonner';
import type { Product } from '@/types';

// Get price from product (simple price field first, fallback to price_tiers)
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

// Loading skeleton
function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-square" />
      <div className="p-4">
        <div className="flex justify-between mb-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="h-5 w-full mb-2" />
        <Skeleton className="h-4 w-24 mb-3" />
        <Skeleton className="h-6 w-20 mb-4" />
        <div className="flex gap-2">
          <Skeleton className="h-9 flex-1" />
          <Skeleton className="h-9 w-20" />
        </div>
      </div>
    </Card>
  );
}

function ProductCard({ product }: { product: Product }) {
  const [isWishlisted, setIsWishlisted] = React.useState(false);
  const addItem = useCartStore((state) => state.addItem);
  
  const price = getProductPrice(product);
  const imageUrl = getProductImage(product);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!price) {
      toast.error('Price not available');
      return;
    }

    addItem({
      product_id: product.id,
      sku: product.sku,
      title: product.title,
      unit_price: price,
      image_url: imageUrl,
      moq: product.moq,
      quantity: product.moq,
    });

    toast.success(`${product.title} added to cart!`, {
      description: `${product.moq} units @ ${formatCurrency(price)}/unit`,
    });
  };

  return (
    <Card className="group relative overflow-hidden border-neutral-200 hover:border-primary-300 hover:shadow-lg transition-all duration-300">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {product.is_in_stock && (
          <Badge variant="success" className="text-xs">
            In Stock
          </Badge>
        )}
        {product.sample_available && (
          <Badge variant="default" className="text-xs">
            Sample Available
          </Badge>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsWishlisted(!isWishlisted);
        }}
        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 hover:bg-white shadow-sm transition-all"
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart
          className={cn(
            'w-4 h-4 transition-colors',
            isWishlisted ? 'fill-red-500 text-red-500' : 'text-neutral-400'
          )}
        />
      </button>

      {/* Product Image */}
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square bg-neutral-50 overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                <Gift className="w-10 h-10 text-primary-600" />
              </div>
            </div>
          )}
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-primary-600/0 group-hover:bg-primary-600/5 transition-colors" />
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4">
        {/* Category */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-neutral-500">{product.category_name}</span>
          <span className="text-xs text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded">
            MOQ: {product.moq}
          </span>
        </div>

        {/* Title */}
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-neutral-800 group-hover:text-primary-600 transition-colors line-clamp-2 mb-2 min-h-[2.5rem]">
            {product.title}
          </h3>
        </Link>

        {/* Lead Time */}
        {/* <p className="text-xs text-neutral-500 mb-3">
          Lead time: {product.lead_time_days} days
        </p> */}

        {/* Price */}
        <div className="flex items-center gap-2 mb-4">
          {price ? (
            <span className="text-lg font-bold text-neutral-900">
              {formatCurrency(price)}
            </span>
          ) : (
            <span className="text-sm text-neutral-500">Price on request</span>
          )}
        </div>

        {/* Actions */}
        {/* <div className="flex gap-2">
          <Button 
            variant="default" 
            size="sm" 
            className="flex-1 rounded-lg"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="w-4 h-4 mr-1" />
            Add to Cart
          </Button>
          <Button variant="outline" size="sm" className="rounded-lg" asChild>
            <Link href={`/products/${product.slug}`}>
              Details
            </Link>
          </Button>
        </div> */}
      </div>
    </Card>
  );
}

// Error state
function FeaturedProductsError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <AlertCircle className="w-12 h-12 text-neutral-400 mb-4" />
      <p className="text-neutral-600 mb-4">Failed to load products</p>
      <Button onClick={onRetry} variant="outline" size="sm">
        Try Again
      </Button>
    </div>
  );
}

export function FeaturedProductsSection() {
  // Fetch latest 8 products, ordered by newest first
  const { data, isLoading, isError, refetch } = useProducts({
    ordering: '-created_at',
    page_size: 8,
  });

  const products = data?.results || [];

  return (
    <section className="py-10 md:py-16 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-neutral-800 mb-2">
              Popular <span className="text-primary-600">Products</span>
            </h2>
            <p className="text-neutral-500">
              Latest products for your corporate gifting needs
            </p>
          </div>
          <Link
            href="/products"
            className="hidden md:flex items-center gap-2 text-primary-600 font-semibold hover:gap-3 transition-all"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && <FeaturedProductsError onRetry={() => refetch()} />}

        {/* Products Grid */}
        {!isLoading && !isError && (
          <>
            {products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-neutral-500">
                No products available yet. Check back soon!
              </div>
            )}
          </>
        )}

        {/* Mobile View All */}
        <div className="mt-8 text-center md:hidden">
          <Link href="/products">
            <Button variant="outline" className="rounded-full">
              View All Products
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}