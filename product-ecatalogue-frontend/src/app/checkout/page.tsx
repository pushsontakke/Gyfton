'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ChevronRight,
  Gift,
  MapPin,
  Check,
  Loader2,
  ShoppingCart,
  Building2,
  User,
  Phone,
  Mail,
  Truck,
  Shield,
  Package,
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/stores';
import { Header, Footer } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { ordersApi } from '@/lib/api';
import { toast } from 'sonner';

// Validation schema for shipping/order form
const orderFormSchema = z.object({
  company_name: z.string().min(1, 'Company name is required'),
  contact_name: z.string().min(1, 'Contact name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  phone: z.string().min(10, 'Valid phone number required'),
  address_line1: z.string().min(1, 'Address is required'),
  address_line2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z
  .string()
  .min(1, 'State is required')
  .refine((state) => state in STATE_CODE_MAP, {
    message: 'Invalid state selected',
  }),

  pincode: z.string().min(6, 'Valid pincode required').max(6, 'Valid pincode required'),
  gst_number: z.string().optional(),
  special_instructions: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

// Indian states list
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry', 'Chandigarh',
];

export const STATE_CODE_MAP: Record<string, number> = {
  'Jammu and Kashmir': 1,
  'Himachal Pradesh': 2,
  'Punjab': 3,
  'Chandigarh': 4,
  'Uttarakhand': 5,
  'Haryana': 6,
  'Delhi': 7,
  'Rajasthan': 8,
  'Uttar Pradesh': 9,
  'Bihar': 10,
  'Sikkim': 11,
  'Arunachal Pradesh': 12,
  'Nagaland': 13,
  'Manipur': 14,
  'Mizoram': 15,
  'Tripura': 16,
  'Meghalaya': 17,
  'Assam': 18,
  'West Bengal': 19,
  'Jharkhand': 20,
  'Odisha': 21,
  'Chhattisgarh': 22,
  'Madhya Pradesh': 23,
  'Gujarat': 24,
  'Daman and Diu': 25,
  'Dadra and Nagar Haveli': 26,
  'Maharashtra': 27,
  'Karnataka': 29,
  'Goa': 30,
  'Lakshadweep': 31,
  'Kerala': 32,
  'Tamil Nadu': 33,
  'Puducherry': 34,
  'Andaman and Nicobar Islands': 35,
  'Telangana': 36,
  'Andhra Pradesh': 37,
  'Ladakh': 38,
};


// Order summary sidebar
function OrderSummary({
  items,
  subtotal,
}: {
  items: ReturnType<typeof useCartStore.getState>['items'];
  subtotal: number;
}) {
  const gstRate = 0.18;
  const gstAmount = subtotal * gstRate;
  const total = subtotal + gstAmount;

  return (
    <Card className="p-6 sticky top-24">
      <h3 className="font-display font-bold text-lg text-neutral-800 mb-4">
        Order Summary
      </h3>

      {/* Items */}
      <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
        {items.map((item) => (
          <div key={item.product_id} className="flex gap-3">
            <div className="w-14 h-14 bg-neutral-100 rounded-lg flex items-center justify-center flex-shrink-0">
              {item.image_url ? (
                <Image
                  src={item.image_url}
                  alt={item.title}
                  width={56}
                  height={56}
                  className="object-cover rounded-lg"
                />
              ) : (
                <Gift className="w-6 h-6 text-neutral-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-800 truncate">
                {item.title}
              </p>
              <p className="text-xs text-neutral-500">
                {item.quantity} × {formatCurrency(item.unit_price)}
              </p>
            </div>
            <p className="text-sm font-semibold text-neutral-800">
              {formatCurrency(item.quantity * item.unit_price)}
            </p>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="border-t border-neutral-200 pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">Subtotal</span>
          <span className="font-medium">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">GST (18%)</span>
          <span className="font-medium">{formatCurrency(gstAmount)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-neutral-600">Shipping</span>
          <span className="font-medium text-green-600">Calculated later</span>
        </div>
        <div className="border-t border-neutral-200 pt-3 mt-3">
          <div className="flex justify-between">
            <span className="font-semibold text-neutral-800">Estimated Total</span>
            <span className="font-bold text-lg text-neutral-900">
              {formatCurrency(total)}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            * Final shipping will be added based on delivery location
          </p>
        </div>
      </div>

      {/* Trust badges */}
      <div className="mt-6 pt-4 border-t border-neutral-200 space-y-2">
        <div className="flex items-center gap-2 text-xs text-neutral-600">
          <Shield className="w-4 h-4 text-green-600" />
          <span>Secure checkout</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-neutral-600">
          <Truck className="w-4 h-4 text-blue-600" />
          <span>Pan India delivery</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-neutral-600">
          <Mail className="w-4 h-4 text-primary-600" />
          <span>Order confirmation via email</span>
        </div>
      </div>
    </Card>
  );
}

// Empty cart message
function EmptyCartMessage() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <ShoppingCart className="w-16 h-16 text-neutral-300 mb-4" />
      <h2 className="text-2xl font-display font-bold text-neutral-800 mb-2">
        Your cart is empty
      </h2>
      <p className="text-neutral-500 mb-6">
        Add some products to your cart before checking out.
      </p>
      <Button asChild>
        <Link href="/products">Browse Products</Link>
      </Button>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [mounted, setMounted] = useState(false);

  const subtotal = getTotalPrice();
  const gstAmount = subtotal * 0.18;
  const total = subtotal + gstAmount;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      company_name: '',
      contact_name: '',
      email: '',
      phone: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      pincode: '',
      gst_number: '',
      special_instructions: '',
    },
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const onSubmit = async (data: OrderFormData) => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare checkout data matching backend CheckoutSerializer
      const checkoutData = {
        // Contact info
        contact_name: data.contact_name,
        contact_email: data.email,
        contact_phone: data.phone,
        
        // Shipping address
        shipping_address: {
          name: data.company_name,
          line1: data.address_line1,
          line2: data.address_line2 || '',
          city: data.city,
          state: data.state,
          state_code: STATE_CODE_MAP[data.state],
          pincode: data.pincode,
          country: 'India',
          phone: data.phone,
        },
        
        // Billing same as shipping (for now)
        same_as_shipping: true,
        
        // Order items
        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          // Optional fields
          branding_details: item.branding_details || undefined,
          packaging_option: item.packaging_option || undefined,
          special_instructions: item.special_instructions || undefined,
        })),
        
        // Customer notes
        customer_notes: data.special_instructions || '',
      };

      // Submit order to backend
      const response = await ordersApi.checkout(checkoutData);

      // Store order number for loading screen
      setOrderNumber(response.data.order_number || response.data.id);
      
      // Clear cart after successful order
      clearCart();

      // Show loading screen before redirect
      setIsRedirecting(true);
      
      toast.success('Order placed successfully!');

      // Small delay for smooth transition
      setTimeout(() => {
        router.push(`/orders/${response.data.id}/success`);
      }, 1500);
    } catch (error: any) {
      console.error('Order submission error:', error);
      const message = error.response?.data?.error || 
                      error.response?.data?.detail ||
                      error.response?.data?.message ||
                      'Failed to place order. Please try again.';
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  // Show loading screen when redirecting after successful order
  if (isRedirecting) {
    return (
      <LoadingScreen 
        message="Order Placed Successfully!" 
        submessage={`Order #${orderNumber} - Preparing your confirmation...`}
      />
    );
  }

  if (!mounted) return null;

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
              <Link href="/cart" className="text-neutral-500 hover:text-primary-600">
                Cart
              </Link>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
              <span className="text-neutral-800 font-medium">Checkout</span>
            </nav>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {items.length === 0 ? (
            <EmptyCartMessage />
          ) : (
            <>
              {/* Page Header */}
              <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-display font-bold text-neutral-800 mb-2">
                  Checkout
                </h1>
                <p className="text-neutral-500">
                  Fill in your details to complete your order
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Order Form */}
                <div className="lg:col-span-2">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <Card className="p-6 mb-6">
                      {/* Section Header */}
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <h2 className="text-lg font-display font-bold text-neutral-800">
                            Shipping Information
                          </h2>
                          <p className="text-sm text-neutral-500">
                            Where should we deliver your order?
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {/* Company & Contact */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                              Company Name *
                            </label>
                            <div className="relative">
                              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                              <Input
                                placeholder="Your Company Pvt Ltd"
                                className="pl-10 h-11"
                                {...register('company_name')}
                              />
                            </div>
                            {errors.company_name && (
                              <p className="text-sm text-red-500 mt-1">{errors.company_name.message}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                              Contact Person *
                            </label>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                              <Input
                                placeholder="John Doe"
                                className="pl-10 h-11"
                                {...register('contact_name')}
                              />
                            </div>
                            {errors.contact_name && (
                              <p className="text-sm text-red-500 mt-1">{errors.contact_name.message}</p>
                            )}
                          </div>
                        </div>

                        {/* Email & Phone */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                              Email *
                            </label>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                              <Input
                                type="email"
                                placeholder="you@company.com"
                                className="pl-10 h-11"
                                {...register('email')}
                              />
                            </div>
                            {errors.email && (
                              <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                              Phone *
                            </label>
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                              <Input
                                type="tel"
                                placeholder="9876543210"
                                className="pl-10 h-11"
                                {...register('phone')}
                              />
                            </div>
                            {errors.phone && (
                              <p className="text-sm text-red-500 mt-1">{errors.phone.message}</p>
                            )}
                          </div>
                        </div>

                        {/* Address */}
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                            Address Line 1 *
                          </label>
                          <Input
                            placeholder="Building, Street"
                            className="h-11"
                            {...register('address_line1')}
                          />
                          {errors.address_line1 && (
                            <p className="text-sm text-red-500 mt-1">{errors.address_line1.message}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                            Address Line 2
                          </label>
                          <Input
                            placeholder="Area, Landmark (Optional)"
                            className="h-11"
                            {...register('address_line2')}
                          />
                        </div>

                        {/* City, State, Pincode */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                              City *
                            </label>
                            <Input
                              placeholder="Pune"
                              className="h-11"
                              {...register('city')}
                            />
                            {errors.city && (
                              <p className="text-sm text-red-500 mt-1">{errors.city.message}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                              State *
                            </label>
                            <select
                              className="w-full h-11 px-3 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                              {...register('state')}
                            >
                              <option value="">Select State</option>
                              {INDIAN_STATES.map((state) => (
                                <option key={state} value={state}>
                                  {state}
                                </option>
                              ))}
                            </select>
                            {errors.state && (
                              <p className="text-sm text-red-500 mt-1">{errors.state.message}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                              Pincode *
                            </label>
                            <Input
                              placeholder="400001"
                              className="h-11"
                              {...register('pincode')}
                            />
                            {errors.pincode && (
                              <p className="text-sm text-red-500 mt-1">{errors.pincode.message}</p>
                            )}
                          </div>
                        </div>

                        {/* GST Number */}
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                            GST Number (Optional)
                          </label>
                          <Input
                            placeholder="22AAAAA0000A1Z5"
                            className="h-11"
                            {...register('gst_number')}
                          />
                          <p className="text-xs text-neutral-500 mt-1">
                            Provide GST number for tax invoice
                          </p>
                        </div>

                        {/* Special Instructions */}
                        <div>
                          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                            Special Instructions (Optional)
                          </label>
                          <textarea
                            placeholder="Any special delivery instructions, branding requirements, or notes..."
                            className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                            rows={3}
                            {...register('special_instructions')}
                          />
                        </div>
                      </div>
                    </Card>

                    {/* Order Summary Card (Mobile) */}
                    <div className="lg:hidden mb-6">
                      <Card className="p-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-neutral-800">Order Total</span>
                          <span className="text-xl font-bold text-neutral-900">
                            {formatCurrency(total)}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500">
                          Includes GST. Shipping calculated separately.
                        </p>
                      </Card>
                    </div>

                    {/* Submit Button */}
                    <Card className="p-6">
                      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="text-center sm:text-left">
                          <p className="text-sm text-neutral-600 mb-1">
                            By placing this order, you agree to our{' '}
                            <Link href="/terms" className="text-primary-600 hover:underline">
                              Terms & Conditions
                            </Link>
                          </p>
                          <p className="text-xs text-neutral-500">
                            You will receive an order confirmation email
                          </p>
                        </div>
                        <Button
                          type="submit"
                          size="lg"
                          className="w-full sm:w-auto min-w-[200px]"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                              Placing Order...
                            </>
                          ) : (
                            <>
                              <Package className="w-5 h-5 mr-2" />
                              Place Order
                            </>
                          )}
                        </Button>
                      </div>
                    </Card>
                  </form>
                </div>

                {/* Order Summary Sidebar (Desktop) */}
                <div className="hidden lg:block lg:col-span-1">
                  <OrderSummary items={items} subtotal={subtotal} />
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}