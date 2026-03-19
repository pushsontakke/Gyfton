'use client';

import * as React from 'react';
import { use, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronRight,
  Gift,
  AlertCircle,
  ShoppingCart,
  Heart,
  Share2,
  Check,
  Truck,
  Shield,
  Package,
  Minus,
  Plus,
  ChevronLeft,
  Loader2,
  X,
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useProduct } from '@/hooks';
import { useCartStore } from '@/stores';
import { Header, Footer } from '@/components/layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import type { ProductDetail, PriceTier } from '@/types';
import { useRouter } from 'next/navigation';
import { enquiriesApi } from '@/lib/api/enquiries';
import SampleRequestButton, { SampleAvailabilityBadge } from '@/components/products/sample-request';

// Get product price (simple price first, fallback to price_tiers)
function getProductPrice(product: ProductDetail | undefined): number | null {
  if (!product) return null;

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

// Loading skeleton
function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Images skeleton */}
        <div>
          <Skeleton className="aspect-square rounded-2xl mb-4" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="w-20 h-20 rounded-lg" />
            ))}
          </div>
        </div>

        {/* Info skeleton */}
        <div>
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-8 w-full mb-4" />
          <Skeleton className="h-6 w-32 mb-6" />
          <Skeleton className="h-24 w-full mb-6" />
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

// Image gallery component
function ImageGallery({ images, title }: { images: ProductDetail['images']; title: string }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const displayImages = images && images.length > 0 ? images : null;
  const selectedImage = displayImages?.[selectedIndex];

  return (
    <div>
      {/* Main Image */}
      <div className="relative aspect-square bg-neutral-100 rounded-2xl overflow-hidden mb-4">
        {selectedImage ? (
          <Image
            src={selectedImage.image_url || selectedImage.image}
            alt={selectedImage.alt_text || title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
              <Gift className="w-16 h-16 text-primary-600" />
            </div>
          </div>
        )}

        {/* Navigation arrows */}
        {displayImages && displayImages.length > 1 && (
          <>
            <button
              onClick={() => setSelectedIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1))}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white shadow-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1))}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white shadow-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {displayImages && displayImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {displayImages.map((image, index) => (
            <button
              key={image.id}
              onClick={() => setSelectedIndex(index)}
              className={cn(
                'relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all',
                selectedIndex === index ? 'border-primary-500' : 'border-transparent hover:border-neutral-300'
              )}
            >
              <Image
                src={image.image_url || image.image}
                alt={image.alt_text || `${title} ${index + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Price tiers table
function PriceTiersTable({ tiers }: { tiers: PriceTier[] | null }) {
  if (!tiers || tiers.length === 0) return null;

  const sorted = [...tiers].sort((a, b) => a.min_qty - b.min_qty);

  return (
    <div className="border border-neutral-200 rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-neutral-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-neutral-600">Quantity</th>
            <th className="px-4 py-3 text-right font-medium text-neutral-600">Unit Price</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {sorted.map((tier, index) => (
            <tr key={index} className="hover:bg-neutral-50">
              <td className="px-4 py-3 text-neutral-800">
                {tier.min_qty}{tier.max_qty ? ` - ${tier.max_qty}` : '+'} units
              </td>
              <td className="px-4 py-3 text-right font-semibold text-neutral-900">
                {formatCurrency(tier.unit_price)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = use(params);
  const { data: product, isLoading, isError } = useProduct(slug);
  const addItem = useCartStore((state) => state.addItem);

  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const router = useRouter();
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    message: '',
    branding_required: false,
    branding_details: '',
    required_by_date: '',
    delivery_location: '',
  });

  // Pre-fill form with user data from localStorage
  React.useEffect(() => {
    const userName = localStorage.getItem('user_name') || '';
    const userEmail = localStorage.getItem('user_email') || '';
    const userPhone = localStorage.getItem('user_phone') || '';

    setQuoteForm(prev => ({
      ...prev,
      contact_name: userName,
      contact_email: userEmail,
      contact_phone: userPhone,
    }));
  }, []);

  // Update quantity when product loads
  React.useEffect(() => {
    if (product && product.moq) {
      setQuantity(product.moq);
    }
  }, [product]);

  // Get price (simple price field or fallback to price_tiers)
  const unitPrice = getProductPrice(product);
  const totalPrice = unitPrice ? unitPrice * quantity : 0;

  // const handleAddToCart = () => {
  //   if (!product) {
  //     toast.error('Product not available');
  //     return;
  //   }

  //   if (!unitPrice) {
  //     toast.error('Price not available. Please contact us for pricing.');
  //     return;
  //   }

  //   setIsAddingToCart(true);

  //   try {
  //     addItem({
  //       product_id: product.id,
  //       sku: product.sku,
  //       title: product.title,
  //       unit_price: unitPrice,
  //       image_url: product.primary_image || null,
  //       moq: product.moq,
  //       quantity: quantity,
  //     });

  //     toast.success(`${product.title} added to cart!`, {
  //       description: `${quantity} units @ ${formatCurrency(unitPrice)}/unit`,
  //     });
  //   } catch (error) {
  //     toast.error('Failed to add to cart');
  //   } finally {
  //     setIsAddingToCart(false);
  //   }
  // };


  const handleRequestQuote = async () => {
    if (!product) {
      toast.error('Product not available');
      return;
    }

    // Check if user is logged in
    const token = localStorage.getItem('auth_token');
    if (!token) {
      toast.error('Please login to request a quote');
      router.push('/login');
      return;
    }

    setShowQuoteModal(true);
  };

  const handleSubmitQuote = async () => {
    if (!product) return;

    // Validate required fields
    if (!quoteForm.contact_name || !quoteForm.contact_email || !quoteForm.contact_phone) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await enquiriesApi.create({
        product_id: product.id,
        quantity: quantity,
        contact_name: quoteForm.contact_name,
        contact_email: quoteForm.contact_email,
        contact_phone: quoteForm.contact_phone,
        message: quoteForm.message,
        branding_required: quoteForm.branding_required,
        branding_details: quoteForm.branding_details,
        required_by_date: quoteForm.required_by_date || undefined,
        delivery_location: quoteForm.delivery_location,
      });

      toast.success('Quote request submitted!', {
        description: `Enquiry #${response.data.enquiry.enquiry_number} - We'll contact you shortly.`,
      });

      setShowQuoteModal(false);

      // Reset form
      setQuoteForm({
        contact_name: quoteForm.contact_name,
        contact_email: quoteForm.contact_email,
        contact_phone: quoteForm.contact_phone,
        message: '',
        branding_required: false,
        branding_details: '',
        required_by_date: '',
        delivery_location: '',
      });
    } catch (error: any) {
      const message = error.response?.data?.detail ||
        error.response?.data?.message ||
        'Failed to submit quote request. Please try again.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };



  const handleQuantityChange = (delta: number) => {
    if (!product) return;
    const newQty = quantity + delta;
    if (newQty >= product.moq) {
      setQuantity(newQty);
    }
  };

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
              <Link href="/products" className="text-neutral-500 hover:text-primary-600">
                Products
              </Link>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
              <span className="text-neutral-800 font-medium truncate max-w-[200px]">
                {isLoading ? <Skeleton className="h-4 w-32 inline-block" /> : product?.title}
              </span>
            </nav>
          </div>
        </div>

        {/* Loading */}
        {isLoading && <ProductDetailSkeleton />}

        {/* Error */}
        {isError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="flex flex-col items-center justify-center text-center">
              <AlertCircle className="w-16 h-16 text-neutral-300 mb-4" />
              <h3 className="text-xl font-semibold text-neutral-700 mb-2">
                Product not found
              </h3>
              <p className="text-neutral-500 mb-6">
                The product you're looking for doesn't exist or has been removed.
              </p>
              <Button asChild variant="default">
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          </div>
        )}

        {/* Product Content */}
        {!isLoading && !isError && product && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              {/* Left: Images */}
              <ImageGallery images={product.images} title={product.title} />

              {/* Right: Product Info */}
              <div>
                {/* Category & SKU */}
                <div className="flex items-center gap-3 mb-2">
                  <Link
                    href={`/categories/${product.category_slug}`}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    {product.category_name}
                  </Link>
                  <span className="text-neutral-300">•</span>
                  <span className="text-sm text-neutral-500">SKU: {product.sku}</span>
                </div>

                {/* Title */}
                <h1 className="text-2xl md:text-3xl font-display font-bold text-neutral-800 mb-4">
                  {product.title}
                </h1>

                {/* Status badges */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {product.is_in_stock ? (
                    <Badge variant="success">
                      <Check className="w-3 h-3 mr-1" />
                      In Stock
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Out of Stock</Badge>
                  )}
                  {product.sample_available && (
                    <Badge variant="default">Sample Available</Badge>
                  )}
                  {product.sample_available && (
                    <SampleAvailabilityBadge product={product} />
                  )}
                  <Badge variant="outline">MOQ: {product.moq} units</Badge>
                  <Badge variant="outline">Lead time: {product.lead_time_days} days</Badge>
                </div>

                {/* Price */}
                <div className="bg-primary-50 rounded-xl p-4 mb-6">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-3xl font-bold text-primary-600">
                      {unitPrice ? formatCurrency(unitPrice) : 'Price on request'}
                    </span>
                    <span className="text-neutral-500">per unit</span>
                  </div>
                  {unitPrice && (
                    <p className="text-sm text-neutral-600">
                      Total: {formatCurrency(totalPrice)} for {quantity} units
                    </p>
                  )}
                </div>

                {/* Quantity selector */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Quantity (Min: {product.moq})
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-neutral-300 rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(-10)}
                        disabled={quantity <= product.moq}
                        className="p-3 hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || product.moq;
                          setQuantity(Math.max(product.moq, val));
                        }}
                        min={product.moq}
                        className="w-20 text-center border-x border-neutral-300 py-3 focus:outline-none"
                      />
                      <button
                        onClick={() => handleQuantityChange(10)}
                        className="p-3 hover:bg-neutral-100"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-sm text-neutral-500">
                      Increment by 10
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mb-8">
                  <Button
                    onClick={handleRequestQuote}
                    size="lg"
                    className="flex-1"
                  >
                    Request for Quote
                  </Button>
                  {/* NEW: Sample Request Button */}
                  {product.sample_available && (
                    <SampleRequestButton product={product} />
                  )}
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setIsWishlisted(!isWishlisted)}
                  >
                    <Heart className={cn('w-5 h-5', isWishlisted && 'fill-red-500 text-red-500')} />
                  </Button>
                </div>

                {/* Price tiers */}
                {product.price_tiers && product.price_tiers.length > 1 && (
                  <div className="mb-8">
                    <h3 className="font-semibold text-neutral-800 mb-3">Bulk Pricing</h3>
                    <PriceTiersTable tiers={product.price_tiers} />
                  </div>
                )}

                {/* Features */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-neutral-200">
                    <Truck className="w-6 h-6 text-primary-600 mb-2" />
                    <span className="text-xs text-neutral-600">
                      {product.lead_time_days} days delivery
                    </span>
                  </div>
                  <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-neutral-200">
                    <Shield className="w-6 h-6 text-primary-600 mb-2" />
                    <span className="text-xs text-neutral-600">Quality Assured</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-4 bg-white rounded-xl border border-neutral-200">
                    <Package className="w-6 h-6 text-primary-600 mb-2" />
                    <span className="text-xs text-neutral-600">Bulk Orders</span>
                  </div>
                </div>

                {/* Description */}
                {product.description && (
                  <div className="mb-8">
                    <h3 className="font-semibold text-neutral-800 mb-3">Description</h3>
                    <p className="text-neutral-600 whitespace-pre-line">{product.description}</p>
                  </div>
                )}

                {/* Branding Options */}
                {product.branding_options && product.branding_options.length > 0 && (
                  <div className="mb-8">
                    <h3 className="font-semibold text-neutral-800 mb-3">Branding Options</h3>
                    <div className="space-y-2">
                      {product.branding_options.map((option, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-white rounded-lg border border-neutral-200"
                        >
                          <div>
                            <p className="font-medium text-neutral-800">{option.method}</p>
                            <p className="text-sm text-neutral-500">{option.position}</p>
                          </div>
                          {option.per_unit_cost && (
                            <span className="text-sm font-medium text-neutral-700">
                              +{formatCurrency(option.per_unit_cost)}/unit
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Packaging Options */}
                {product.packaging_options && product.packaging_options.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-neutral-800 mb-3">Packaging Options</h3>
                    <div className="space-y-2">
                      {product.packaging_options.map((option, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-white rounded-lg border border-neutral-200"
                        >
                          <div>
                            <p className="font-medium text-neutral-800">{option.type}</p>
                            {option.description && (
                              <p className="text-sm text-neutral-500">{option.description}</p>
                            )}
                          </div>
                          {option.additional_cost && parseFloat(option.additional_cost) > 0 ? (
                            <span className="text-sm font-medium text-neutral-700">
                              +{formatCurrency(option.additional_cost)}
                            </span>
                          ) : (
                            <Badge variant="success">Included</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quote Request Modal */}
        {showQuoteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setShowQuoteModal(false)}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-neutral-800">Request for Quote</h2>
                  <button
                    onClick={() => setShowQuoteModal(false)}
                    className="p-2 hover:bg-neutral-100 rounded-full"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Product Summary */}
                <div className="bg-neutral-50 rounded-xl p-4 mb-6">
                  <p className="text-sm text-neutral-500 mb-1">Product</p>
                  <p className="font-medium text-neutral-800">{product?.title}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <span className="text-neutral-600">Qty: <strong>{quantity}</strong></span>
                    {unitPrice && (
                      <span className="text-neutral-600">
                        Est. Total: <strong>{formatCurrency(totalPrice)}</strong>
                      </span>
                    )}
                  </div>
                </div>

                {/* Form */}
                <div className="space-y-4">
                  {/* Contact Name */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Contact Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={quoteForm.contact_name}
                      onChange={(e) => setQuoteForm({ ...quoteForm, contact_name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Your name"
                    />
                  </div>

                  {/* Contact Email */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={quoteForm.contact_email}
                      onChange={(e) => setQuoteForm({ ...quoteForm, contact_email: e.target.value })}
                      className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="your@email.com"
                    />
                  </div>

                  {/* Contact Phone */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={quoteForm.contact_phone}
                      onChange={(e) => setQuoteForm({ ...quoteForm, contact_phone: e.target.value })}
                      className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  {/* Delivery Location */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Delivery Location
                    </label>
                    <input
                      type="text"
                      value={quoteForm.delivery_location}
                      onChange={(e) => setQuoteForm({ ...quoteForm, delivery_location: e.target.value })}
                      className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="City, State"
                    />
                  </div>

                  {/* Required By Date */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Required By
                    </label>
                    <input
                      type="date"
                      value={quoteForm.required_by_date}
                      onChange={(e) => setQuoteForm({ ...quoteForm, required_by_date: e.target.value })}
                      className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  {/* Branding Required */}
                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={quoteForm.branding_required}
                        onChange={(e) => setQuoteForm({ ...quoteForm, branding_required: e.target.checked })}
                        className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-neutral-700">Branding/Customization Required</span>
                    </label>
                  </div>

                  {/* Branding Details */}
                  {quoteForm.branding_required && (
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        Branding Details
                      </label>
                      <textarea
                        value={quoteForm.branding_details}
                        onChange={(e) => setQuoteForm({ ...quoteForm, branding_details: e.target.value })}
                        className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        rows={2}
                        placeholder="Logo position, colors, etc."
                      />
                    </div>
                  )}

                  {/* Message */}
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Additional Requirements
                    </label>
                    <textarea
                      value={quoteForm.message}
                      onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                      className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      rows={3}
                      placeholder="Any specific requirements or questions..."
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 bg-white border-t border-neutral-200 px-6 py-4 rounded-b-2xl">
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowQuoteModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleSubmitQuote}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Request'
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}