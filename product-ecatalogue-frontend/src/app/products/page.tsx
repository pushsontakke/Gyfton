'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  Gift,
  AlertCircle,
  ChevronDown,
  X,
  SlidersHorizontal,
  IndianRupee,
  Package,
  Truck,
  Filter,
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useProducts, useCategories } from '@/hooks';
import { Header, Footer } from '@/components/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { Product, ProductFilters } from '@/types';

// Get product price (simple price first, fallback to price_tiers)
function getProductPrice(product: Product): number | null {
  if (product.price) {
    return parseFloat(product.price);
  }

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
function ProductsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 12 }).map((_, i) => (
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
          {product.is_in_stock ? (
            <Badge variant="success" className="text-xs">In Stock</Badge>
          ) : (
            <Badge variant="secondary" className="text-xs">Out of Stock</Badge>
          )}
          {product.sample_available && (
            <Badge variant="default" className="text-xs">Sample Available</Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        <p className="text-xs text-neutral-500 mb-1">{product.category_name}</p>

        {/* Title */}
        <h3 className="font-semibold text-neutral-800 group-hover:text-primary-600 transition-colors line-clamp-2 mb-2 min-h-[2.5rem]">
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

        {/* Lead time */}
        {/* <div className="flex items-center justify-between text-xs text-neutral-500">
          <span>Lead time: {product.lead_time_days} days</span>
        </div> */}
      </div>
    </Link>
  );
}

// Range Input Component
function RangeInput({
  label,
  icon: Icon,
  minValue,
  maxValue,
  minPlaceholder,
  maxPlaceholder,
  onMinChange,
  onMaxChange,
  prefix,
}: {
  label: string;
  icon: React.ElementType;
  minValue: string | number | undefined;
  maxValue: string | number | undefined;
  minPlaceholder: string;
  maxPlaceholder: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  prefix?: string;
}) {
  return (
    <div className="mb-4">
      <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 mb-3">
        <Icon className="w-4 h-4 text-neutral-500" />
        {label}
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          {prefix && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">
              {prefix}
            </span>
          )}
          <Input
            type="number"
            placeholder={minPlaceholder}
            value={minValue || ''}
            onChange={(e) => onMinChange(e.target.value)}
            className={cn("h-9 text-sm", prefix && "pl-7")}
          />
        </div>
        <span className="flex items-center text-neutral-400">-</span>
        <div className="relative flex-1">
          {prefix && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 text-sm">
              {prefix}
            </span>
          )}
          <Input
            type="number"
            placeholder={maxPlaceholder}
            value={maxValue || ''}
            onChange={(e) => onMaxChange(e.target.value)}
            className={cn("h-9 text-sm", prefix && "pl-7")}
          />
        </div>
      </div>
    </div>
  );
}

// Quick filter buttons for common ranges
function QuickFilters({
  options,
  activeMin,
  activeMax,
  onSelect,
}: {
  options: { label: string; min?: number; max?: number }[];
  activeMin?: number;
  activeMax?: number;
  onSelect: (min?: number, max?: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5 mb-2">
      {options.map((option, index) => {
        const isActive = option.min === activeMin && option.max === activeMax;
        return (
          <button
            key={index}
            onClick={() => onSelect(option.min, option.max)}
            className={cn(
              "px-2.5 py-1 text-xs rounded-full border transition-colors",
              isActive
                ? "bg-primary-600 text-white border-primary-600"
                : "bg-white text-neutral-600 border-neutral-300 hover:border-primary-400 hover:text-primary-600"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

// Filter sidebar component
function FilterSidebar({
  filters,
  onFilterChange,
  categories,
  onClearFilters,
}: {
  filters: ProductFilters;
  onFilterChange: (updates: Partial<ProductFilters>) => void;
  categories: { id: string; name: string; slug: string }[] | undefined;
  onClearFilters: () => void;
}) {
  const hasActiveFilters =
    filters.category ||
    filters.search ||
    filters.in_stock ||
    filters.sample_available ||
    filters.min_price ||
    filters.max_price ||
    filters.min_moq ||
    filters.max_moq ||
    filters.min_lead_time ||
    filters.max_lead_time;

  // Price range quick options
  const priceOptions = [
    { label: 'Under ₹500', max: 500 },
    { label: '₹500-1K', min: 500, max: 1000 },
    { label: '₹1K-2.5K', min: 1000, max: 2500 },
    { label: '₹2.5K-5K', min: 2500, max: 5000 },
    { label: '₹5K+', min: 5000 },
  ];

  // MOQ range quick options
  const moqOptions = [
    { label: '1-50', min: 1, max: 50 },
    { label: '51-100', min: 51, max: 100 },
    { label: '101-250', min: 101, max: 250 },
    { label: '251-500', min: 251, max: 500 },
    { label: '500+', min: 500 },
  ];

  // Lead time quick options
  const leadTimeOptions = [
    { label: '1-3 days', max: 3 },
    { label: '4-7 days', min: 4, max: 7 },
    { label: '1-2 wks', min: 7, max: 14 },
    { label: '2-4 wks', min: 14, max: 28 },
    { label: '4+ wks', min: 28 },
  ];

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-5 sticky top-24">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-neutral-800 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-xs text-primary-600 hover:text-primary-700 font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category filter */}
      <div className="mb-6">
        <label className="flex items-center gap-2 text-sm font-medium text-neutral-700 mb-2">
          <Filter className="w-4 h-4 text-neutral-500" />
          Category
        </label>
        <select
          value={filters.category || ''}
          onChange={(e) => onFilterChange({ category: e.target.value || undefined })}
          className="w-full h-9 px-3 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">All Categories</option>
          {categories?.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Availability filters */}
      {/* <div className="mb-6 pb-6 border-b border-neutral-100">
        <label className="text-sm font-medium text-neutral-700 mb-3 block">
          Availability
        </label>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.in_stock || false}
              onChange={(e) => onFilterChange({ in_stock: e.target.checked || undefined })}
              className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm text-neutral-700">In Stock Only</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.sample_available || false}
              onChange={(e) => onFilterChange({ sample_available: e.target.checked || undefined })}
              className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm text-neutral-700">Sample Available</span>
          </label>
        </div>
      </div> */}

      {/* Price Range */}
      <div className="mb-6 pb-6 border-b border-neutral-100">
        <RangeInput
          label="Price Range"
          icon={IndianRupee}
          minValue={filters.min_price}
          maxValue={filters.max_price}
          minPlaceholder="Min"
          maxPlaceholder="Max"
          onMinChange={(val) => onFilterChange({ min_price: val ? parseInt(val) : undefined })}
          onMaxChange={(val) => onFilterChange({ max_price: val ? parseInt(val) : undefined })}
          prefix="₹"
        />
        <QuickFilters
          options={priceOptions}
          activeMin={filters.min_price}
          activeMax={filters.max_price}
          onSelect={(min, max) => onFilterChange({ min_price: min, max_price: max })}
        />
      </div>

      {/* MOQ Range */}
      <div className="mb-6 pb-6 border-b border-neutral-100">
        <RangeInput
          label="Quantity (MOQ)"
          icon={Package}
          minValue={filters.min_moq}
          maxValue={filters.max_moq}
          minPlaceholder="Min"
          maxPlaceholder="Max"
          onMinChange={(val) => onFilterChange({ min_moq: val ? parseInt(val) : undefined })}
          onMaxChange={(val) => onFilterChange({ max_moq: val ? parseInt(val) : undefined })}
        />
        <QuickFilters
          options={moqOptions}
          activeMin={filters.min_moq}
          activeMax={filters.max_moq}
          onSelect={(min, max) => onFilterChange({ min_moq: min, max_moq: max })}
        />
      </div>

      {/* Lead Time Range */}
      <div>
        <RangeInput
          label="Delivery Time (Days)"
          icon={Truck}
          minValue={filters.min_lead_time}
          maxValue={filters.max_lead_time}
          minPlaceholder="Min"
          maxPlaceholder="Max"
          onMinChange={(val) => onFilterChange({ min_lead_time: val ? parseInt(val) : undefined })}
          onMaxChange={(val) => onFilterChange({ max_lead_time: val ? parseInt(val) : undefined })}
        />
        <QuickFilters
          options={leadTimeOptions}
          activeMin={filters.min_lead_time}
          activeMax={filters.max_lead_time}
          onSelect={(min, max) => onFilterChange({ min_lead_time: min, max_lead_time: max })}
        />
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Parse filters from URL
  const [filters, setFilters] = React.useState<ProductFilters>({
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    in_stock: searchParams.get('in_stock') === 'true' || undefined,
    sample_available: searchParams.get('sample_available') === 'true' || undefined,
    min_price: searchParams.get('min_price') ? parseInt(searchParams.get('min_price')!) : undefined,
    max_price: searchParams.get('max_price') ? parseInt(searchParams.get('max_price')!) : undefined,
    min_moq: searchParams.get('min_moq') ? parseInt(searchParams.get('min_moq')!) : undefined,
    max_moq: searchParams.get('max_moq') ? parseInt(searchParams.get('max_moq')!) : undefined,
    min_lead_time: searchParams.get('min_lead_time') ? parseInt(searchParams.get('min_lead_time')!) : undefined,
    max_lead_time: searchParams.get('max_lead_time') ? parseInt(searchParams.get('max_lead_time')!) : undefined,
    page_size: 20,
  });

  const [searchInput, setSearchInput] = React.useState(filters.search || '');
  const [debouncedSearch, setDebouncedSearch] = React.useState(filters.search || '');

  

  const [currentPage, setCurrentPage] = React.useState(1);
  const ITEMS_PER_PAGE = 12;

  const [showMobileFilters, setShowMobileFilters] = React.useState(false);

  const { data: productsData, isLoading, isError, refetch } = useProducts({ page_size: 100 }); // Fetch all products
  const { data: categories } = useCategories();

  // Client-side filtering
  const filteredProducts = React.useMemo(() => {
    let results = productsData?.results || [];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      results = results.filter(
        (p) =>
          p.title.toLowerCase().includes(searchLower) ||
          p.sku.toLowerCase().includes(searchLower) ||
          p.category_name?.toLowerCase().includes(searchLower) ||
          p.description?.toLowerCase().includes(searchLower)
      );
    }

    // Category filter
    if (filters.category) {
      results = results.filter((p) => p.category === filters.category);
    }

    // In stock filter
    if (filters.in_stock) {
      results = results.filter((p) => p.is_in_stock);
    }

    // Sample available filter
    if (filters.sample_available) {
      results = results.filter((p) => p.sample_available);
    }

    // Price range filter
    if (filters.min_price || filters.max_price) {
      results = results.filter((p) => {
        const price = getProductPrice(p);
        if (!price) return false;
        if (filters.min_price && price < filters.min_price) return false;
        if (filters.max_price && price > filters.max_price) return false;
        return true;
      });
    }

    // MOQ range filter
    if (filters.min_moq || filters.max_moq) {
      results = results.filter((p) => {
        if (filters.min_moq && p.moq < filters.min_moq) return false;
        if (filters.max_moq && p.moq > filters.max_moq) return false;
        return true;
      });
    }

    // Lead time range filter
    if (filters.min_lead_time || filters.max_lead_time) {
      results = results.filter((p) => {
        if (filters.min_lead_time && p.lead_time_days < filters.min_lead_time) return false;
        if (filters.max_lead_time && p.lead_time_days > filters.max_lead_time) return false;
        return true;
      });
    }

    return results;
  }, [productsData?.results, filters]);

  const totalCount = filteredProducts.length;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
  const products = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [filters.search, filters.category, filters.in_stock, filters.sample_available,
  filters.min_price, filters.max_price, filters.min_moq, filters.max_moq,
  filters.min_lead_time, filters.max_lead_time]);

  // Update URL when filters change
  const updateFilters = (newFilters: ProductFilters) => {
    setFilters(newFilters);

    // Update URL
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && key !== 'page_size') {
        params.set(key, String(value));
      }
    });
    const queryString = params.toString();
    router.push(`/products${queryString ? `?${queryString}` : ''}`, { scroll: false });
  };

  const handleFilterChange = (updates: Partial<ProductFilters>) => {
    updateFilters({ ...filters, ...updates });
  };

  // Debounce search input
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      handleFilterChange({ search: searchInput || undefined });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleClearFilters = () => {
    setSearchInput('');
    updateFilters({ page_size: 20 });
  };

  // Count active filters
  const activeFilterCount = [
    filters.category,
    filters.in_stock,
    filters.sample_available,
    filters.min_price || filters.max_price,
    filters.min_moq || filters.max_moq,
    filters.min_lead_time || filters.max_lead_time,
  ].filter(Boolean).length;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-neutral-50">
        {/* Page Header */}
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-neutral-800 mb-4">
              All Products
            </h1>

            {/* Search Bar */}
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <Input
                type="search"
                placeholder="Search products..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-10 h-11"
              />
              {searchInput && (
                <button
                  onClick={() => setSearchInput('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex gap-8">
            {/* Sidebar - Desktop */}
            <div className="hidden lg:block w-72 flex-shrink-0">
              <FilterSidebar
                filters={filters}
                onFilterChange={handleFilterChange}
                categories={categories}
                onClearFilters={handleClearFilters}
              />
            </div>

            {/* Products Grid */}
            <div className="flex-1">
              {/* Results header */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-neutral-600">
                  {isLoading ? (
                    <Skeleton className="h-5 w-32 inline-block" />
                  ) : (
                    `${totalCount} products found`
                  )}
                </p>

                {/* Mobile filter button */}
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setShowMobileFilters(true)}
                >
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-2 w-5 h-5 flex items-center justify-center text-xs bg-primary-600 text-white rounded-full">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </div>

              {/* Active filters */}
              {(filters.search || activeFilterCount > 0) && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {filters.search && (
                    <Badge variant="secondary" className="gap-1 px-3 py-1">
                      Search: {filters.search}
                      <button onClick={() => { setSearchInput(''); handleFilterChange({ search: undefined }); }}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  {filters.category && (
                    <Badge variant="secondary" className="gap-1 px-3 py-1">
                      {categories?.find(c => c.id === filters.category)?.name}
                      <button onClick={() => handleFilterChange({ category: undefined })}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  {filters.in_stock && (
                    <Badge variant="secondary" className="gap-1 px-3 py-1">
                      In Stock
                      <button onClick={() => handleFilterChange({ in_stock: undefined })}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  {filters.sample_available && (
                    <Badge variant="secondary" className="gap-1 px-3 py-1">
                      Sample Available
                      <button onClick={() => handleFilterChange({ sample_available: undefined })}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  {(filters.min_price || filters.max_price) && (
                    <Badge variant="secondary" className="gap-1 px-3 py-1">
                      Price: {filters.min_price ? `₹${filters.min_price}` : '₹0'} - {filters.max_price ? `₹${filters.max_price}` : '∞'}
                      <button onClick={() => handleFilterChange({ min_price: undefined, max_price: undefined })}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  {(filters.min_moq || filters.max_moq) && (
                    <Badge variant="secondary" className="gap-1 px-3 py-1">
                      MOQ: {filters.min_moq || 1} - {filters.max_moq || '∞'}
                      <button onClick={() => handleFilterChange({ min_moq: undefined, max_moq: undefined })}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                  {(filters.min_lead_time || filters.max_lead_time) && (
                    <Badge variant="secondary" className="gap-1 px-3 py-1">
                      Delivery: {filters.min_lead_time || 1} - {filters.max_lead_time || '∞'} days
                      <button onClick={() => handleFilterChange({ min_lead_time: undefined, max_lead_time: undefined })}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  )}
                </div>
              )}

              {/* Loading State */}
              {isLoading && <ProductsSkeleton />}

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
                  <Button onClick={() => refetch()} variant="default">
                    Try Again
                  </Button>
                </div>
              )}

              {/* Products Grid */}
              {!isLoading && !isError && (
                <>
                  {products.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <Gift className="w-16 h-16 text-neutral-300 mb-4" />
                      <h3 className="text-xl font-semibold text-neutral-700 mb-2">
                        No products found
                      </h3>
                      <p className="text-neutral-500 mb-6">
                        Try adjusting your filters or search term.
                      </p>
                      <Button onClick={handleClearFilters} variant="outline">
                        Clear Filters
                      </Button>
                    </div>
                  )}
                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-8">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </Button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter((page) => {
                            // Show first, last, current, and adjacent pages
                            if (page === 1 || page === totalPages) return true;
                            if (Math.abs(page - currentPage) <= 1) return true;
                            return false;
                          })
                          .map((page, index, arr) => (
                            <React.Fragment key={page}>
                              {index > 0 && arr[index - 1] !== page - 1 && (
                                <span className="px-2 text-neutral-400">...</span>
                              )}
                              <button
                                onClick={() => setCurrentPage(page)}
                                className={cn(
                                  "w-9 h-9 rounded-lg text-sm font-medium transition-colors",
                                  currentPage === page
                                    ? "bg-primary-600 text-white"
                                    : "bg-white border border-neutral-300 text-neutral-700 hover:border-primary-400"
                                )}
                              >
                                {page}
                              </button>
                            </React.Fragment>
                          ))}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Filters Modal */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowMobileFilters(false)} />
            <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white overflow-y-auto">
              <div className="p-4 border-b border-neutral-200 flex items-center justify-between sticky top-0 bg-white z-10">
                <h3 className="font-semibold flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                </h3>
                <button onClick={() => setShowMobileFilters(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4">
                <FilterSidebar
                  filters={filters}
                  onFilterChange={(updates) => {
                    handleFilterChange(updates);
                  }}
                  categories={categories}
                  onClearFilters={() => {
                    handleClearFilters();
                    setShowMobileFilters(false);
                  }}
                />
              </div>
              <div className="sticky bottom-0 p-4 bg-white border-t border-neutral-200">
                <Button
                  className="w-full"
                  onClick={() => setShowMobileFilters(false)}
                >
                  Show {totalCount} Results
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}