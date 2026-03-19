'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  ShoppingCart,
  Gift,
  Trash2,
  Minus,
  Plus,
  ChevronRight,
  ArrowRight,
  ShoppingBag,
  Truck,
  Shield,
  Tag,
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/stores';
import { Header, Footer } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';

// Cart item component
function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
}: {
  item: {
    product_id: string;
    sku: string;
    title: string;
    quantity: number;
    unit_price: number;
    image_url: string | null;
    moq: number;
  };
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}) {
  const lineTotal = item.unit_price * item.quantity;

  return (
    <div className="flex gap-4 py-6 border-b border-neutral-200 last:border-0">
      {/* Product Image */}
      <Link href={`/products/${item.product_id}`} className="flex-shrink-0">
        <div className="relative w-24 h-24 md:w-32 md:h-32 bg-neutral-100 rounded-xl overflow-hidden">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Gift className="w-8 h-8 text-neutral-400" />
            </div>
          )}
        </div>
      </Link>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
          <div className="flex-1 min-w-0">
            <Link
              href={`/products/${item.product_id}`}
              className="font-semibold text-neutral-800 hover:text-primary-600 transition-colors line-clamp-2"
            >
              {item.title}
            </Link>
            <p className="text-sm text-neutral-500 mt-1">SKU: {item.sku}</p>
            <p className="text-sm text-neutral-500">MOQ: {item.moq} units</p>
          </div>

          {/* Price - Desktop */}
          <div className="hidden md:block text-right">
            <p className="font-semibold text-neutral-800">
              {formatCurrency(item.unit_price)}
              <span className="text-sm font-normal text-neutral-500">/unit</span>
            </p>
          </div>
        </div>4

        {/* Quantity & Actions */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-3">
            {/* Quantity selector */}
            <div className="flex items-center border border-neutral-300 rounded-lg">
              <button
                onClick={() => onUpdateQuantity(Math.max(item.moq, item.quantity - 10))}
                disabled={item.quantity <= item.moq}
                className="p-2 hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-l-lg"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                value={item.quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || item.moq;
                  onUpdateQuantity(Math.max(item.moq, val));
                }}
                min={item.moq}
                className="w-16 text-center border-x border-neutral-300 py-2 text-sm focus:outline-none"
              />
              <button
                onClick={() => onUpdateQuantity(item.quantity + 10)}
                className="p-2 hover:bg-neutral-100 rounded-r-lg"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Remove button */}
            <button
              onClick={onRemove}
              className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          {/* Line Total */}
          <div className="text-right">
            <p className="md:hidden text-sm text-neutral-500">
              {formatCurrency(item.unit_price)} × {item.quantity}
            </p>
            <p className="font-bold text-neutral-900 text-lg">
              {formatCurrency(lineTotal)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Empty cart component
function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-24 h-24 rounded-full bg-neutral-100 flex items-center justify-center mb-6">
        <ShoppingCart className="w-12 h-12 text-neutral-400" />
      </div>
      <h2 className="text-2xl font-display font-bold text-neutral-800 mb-2">
        Your cart is empty
      </h2>
      <p className="text-neutral-500 mb-8 max-w-md">
        Looks like you haven't added any products to your cart yet. 
        Browse our catalog to find the perfect corporate gifts.
      </p>
      <Button asChild size="lg">
        <Link href="/products">
          <ShoppingBag className="w-5 h-5 mr-2" />
          Browse Products
        </Link>
      </Button>
    </div>
  );
}

// Order summary component
function OrderSummary({
  subtotal,
  itemCount,
  onCheckout,
}: {
  subtotal: number;
  itemCount: number;
  onCheckout: () => void;
}) {
  const [couponCode, setCouponCode] = useState('');

  // For now, no additional fees - can be expanded later
  const shipping = 0; // Will be calculated based on order
  const tax = 0; // GST will be calculated on backend
  const total = subtotal + shipping + tax;

  return (
    <Card className="p-6 sticky top-24">
      <h3 className="font-display font-bold text-lg text-neutral-800 mb-6">
        Order Summary
      </h3>

      {/* Summary lines */}
      <div className="space-y-3 mb-6">
        <div className="flex justify-between text-neutral-600">
          <span>Subtotal ({itemCount} items)</span>
          <span className="font-medium text-neutral-800">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>Shipping</span>
          <span className="font-medium text-neutral-800">
            {shipping === 0 ? 'Calculated at checkout' : formatCurrency(shipping)}
          </span>
        </div>
        <div className="flex justify-between text-neutral-600">
          <span>GST</span>
          <span className="font-medium text-neutral-800">
            {tax === 0 ? 'Calculated at checkout' : formatCurrency(tax)}
          </span>
        </div>
      </div>

      {/* Coupon code */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Coupon Code
        </label>
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Enter code"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            className="flex-1"
          />
          <Button variant="outline" disabled={!couponCode}>
            Apply
          </Button>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-neutral-200 pt-4 mb-6">
        <div className="flex justify-between text-lg">
          <span className="font-semibold text-neutral-800">Estimated Total</span>
          <span className="font-bold text-neutral-900">{formatCurrency(total)}</span>
        </div>
        <p className="text-xs text-neutral-500 mt-1">
          * Final amount will be calculated at checkout including shipping and GST
        </p>
      </div>

      {/* Checkout button */}
      <Button onClick={onCheckout} size="lg" className="w-full mb-4">
        Proceed to Checkout
        <ArrowRight className="w-5 h-5 ml-2" />
      </Button>

      {/* Continue shopping */}
      <Link
        href="/products"
        className="flex items-center justify-center text-sm text-primary-600 hover:text-primary-700 font-medium"
      >
        Continue Shopping
      </Link>

      {/* Trust badges */}
      <div className="mt-6 pt-6 border-t border-neutral-200">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <Shield className="w-4 h-4 text-green-600" />
            <span>Secure Checkout</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <Truck className="w-4 h-4 text-blue-600" />
            <span>Pan India Delivery</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <Tag className="w-4 h-4 text-orange-600" />
            <span>Best Prices</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <Gift className="w-4 h-4 text-primary-600" />
            <span>Quality Assured</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, getTotalItems, getTotalPrice } = useCartStore();

  const handleCheckout = () => {
    // TODO: Navigate to checkout page
    // For now, show alert
    if (items.length === 0) {
      alert('Your cart is empty');
      return;
    }
    // Navigate to checkout (we'll create this page next)
    window.location.href = '/checkout';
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
              <span className="text-neutral-800 font-medium">Shopping Cart</span>
            </nav>
          </div>
        </div>

        {/* Cart Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Title */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-neutral-800">
              Shopping Cart
              {items.length > 0 && (
                <span className="text-lg font-normal text-neutral-500 ml-2">
                  ({getTotalItems()} items)
                </span>
              )}
            </h1>

            {items.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCart}
                className="text-neutral-500 hover:text-red-500"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear Cart
              </Button>
            )}
          </div>

          {/* Empty State */}
          {items.length === 0 && <EmptyCart />}

          {/* Cart Items */}
          {items.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items List */}
              <div className="lg:col-span-2">
                <Card className="p-6">
                  {items.map((item) => (
                    <CartItem
                      key={item.product_id}
                      item={item}
                      onUpdateQuantity={(qty) => updateQuantity(item.product_id, qty)}
                      onRemove={() => removeItem(item.product_id)}
                    />
                  ))}
                </Card>

                {/* Bulk Order Note */}
                <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="flex items-start gap-3">
                    <Gift className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900">Bulk Order?</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        For orders above ₹1,00,000 or 500+ units, contact us for special pricing and customization options.
                      </p>
                      <Link
                        href="/corporates"
                        className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 mt-2"
                      >
                        Contact Sales Team
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <OrderSummary
                  subtotal={getTotalPrice()}
                  itemCount={getTotalItems()}
                  onCheckout={handleCheckout}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
