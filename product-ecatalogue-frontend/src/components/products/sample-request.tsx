/**
 * Sample Request Component
 * 
 * Provides "Request Sample" button and modal form for product detail page.
 * 
 * Usage:
 *   <SampleRequestButton product={product} />
 */

'use client';

import * as React from 'react';
import { useState } from 'react';
import { Package, X, Loader2, Check, Minus, Plus } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { productsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { ProductDetail, SampleRequestData } from '@/types';

// ============================================
// Sample Availability Badge
// ============================================

export function SampleAvailabilityBadge({ product }: { product: ProductDetail }) {
  if (!product.sample_available) {
    return null;
  }

  if (!product.can_request_sample || product.samples_available <= 0) {
    return (
      <Badge variant="secondary" className="text-xs">
        Samples Unavailable
      </Badge>
    );
  }

  return (
    <Badge variant="success" className="text-xs">
      <Package className="w-3 h-3 mr-1" />
      {product.samples_available} Sample{product.samples_available !== 1 ? 's' : ''} Available
    </Badge>
  );
}

// ============================================
// Sample Request Button + Modal
// ============================================

interface SampleRequestButtonProps {
  product: ProductDetail;
  className?: string;
}

export function SampleRequestButton({ product, className }: SampleRequestButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [form, setForm] = useState<Omit<SampleRequestData, 'quantity'>>({
    company_name: '',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    shipping_address: '',
    notes: '',
  });

  // Pre-fill form with user data
  React.useEffect(() => {
    const userName = localStorage.getItem('user_name') || '';
    const userEmail = localStorage.getItem('user_email') || '';
    const userPhone = localStorage.getItem('user_phone') || '';
    const companyName = localStorage.getItem('company_name') || '';

    setForm((prev) => ({
      ...prev,
      contact_name: userName,
      contact_email: userEmail,
      contact_phone: userPhone,
      company_name: companyName,
    }));
  }, []);

  // Check if samples can be requested
  const canRequest = product.sample_available && product.can_request_sample && product.samples_available > 0;
  const maxQuantity = Math.min(product.samples_available, product.max_samples_per_request);
  const sampleCost = product.sample_cost ? parseFloat(product.sample_cost) : 0;
  const totalCost = sampleCost * quantity;

  const handleQuantityChange = (delta: number) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= maxQuantity) {
      setQuantity(newQty);
    }
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!form.company_name || !form.contact_name || !form.contact_email || !form.contact_phone || !form.shipping_address) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.contact_email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await productsApi.requestSample(product.slug, {
        ...form,
        quantity,
      });

      if (response.data.success) {
        toast.success('Sample request submitted!', {
          description: `${quantity} sample(s) requested. Our team will contact you shortly.`,
        });
        setShowModal(false);
        // Reset form
        setQuantity(1);
      } else {
        toast.error(response.data.message || 'Failed to submit request');
      }
    } catch (error: any) {
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.response?.data?.detail ||
        'Failed to submit sample request. Please try again.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Don't render if samples not available at all
  if (!product.sample_available) {
    return null;
  }

  return (
    <>
      {/* Request Sample Button */}
      <Button
        variant="outline"
        size="lg"
        onClick={() => setShowModal(true)}
        disabled={!canRequest}
        className={cn('gap-2', className)}
      >
        <Package className="w-5 h-5" />
        {canRequest ? 'Request Sample' : 'Samples Unavailable'}
      </Button>

      {/* Sample Request Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowModal(false)} />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-neutral-200 px-6 py-4 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-neutral-800">Request Sample</h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-neutral-100 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Product Info */}
              <div className="bg-neutral-50 rounded-xl p-4 mb-6">
                <p className="text-sm text-neutral-500 mb-1">Product</p>
                <p className="font-medium text-neutral-800">{product.title}</p>
                <p className="text-sm text-neutral-500 mt-1">SKU: {product.sku}</p>
                <div className="flex items-center gap-4 mt-3">
                  <Badge variant="outline">
                    {product.samples_available} sample{product.samples_available !== 1 ? 's' : ''} available
                  </Badge>
                  {sampleCost > 0 && (
                    <span className="text-sm text-neutral-600">
                      {formatCurrency(sampleCost)} per sample
                    </span>
                  )}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Quantity (Max: {maxQuantity})
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-neutral-300 rounded-lg">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="p-3 hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= maxQuantity}
                      className="p-3 hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {sampleCost > 0 && (
                    <span className="text-sm text-neutral-600">
                      Total: <strong>{formatCurrency(totalCost)}</strong>
                    </span>
                  )}
                </div>
              </div>

              {/* Form */}
              <div className="space-y-4">
                {/* Company Name */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.company_name}
                    onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Your company name"
                  />
                </div>

                {/* Contact Name */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Contact Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.contact_name}
                    onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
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
                    value={form.contact_email}
                    onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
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
                    value={form.contact_phone}
                    onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="+91 98765 43210"
                  />
                </div>

                {/* Shipping Address */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Shipping Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={form.shipping_address}
                    onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    rows={3}
                    placeholder="Full shipping address with pincode"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Additional Notes
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    rows={2}
                    placeholder="Any specific requirements..."
                  />
                </div>
              </div>

              {/* Sample Cost Notice */}
              {sampleCost > 0 && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800">
                    <strong>Note:</strong> Sample cost of {formatCurrency(totalCost)} will be charged. 
                    Our team will share payment details after confirming availability.
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-neutral-200 px-6 py-4 rounded-b-2xl">
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Submit Request
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SampleRequestButton;