'use client';

import { use } from 'react';
import Link from 'next/link';
import {
  CheckCircle,
  Package,
  Mail,
  ArrowRight,
  Download,
  Home,
} from 'lucide-react';
import { Header, Footer } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface OrderSuccessPageProps {
  params: Promise<{ id: string }>;
}

export default function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  const { id } = use(params);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-neutral-50 flex items-center justify-center py-12">
        <div className="max-w-lg mx-auto px-4 text-center">
          {/* Success Icon */}
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-display font-bold text-neutral-800 mb-3">
            Order Placed Successfully!
          </h1>
          <p className="text-neutral-500 mb-8">
            Thank you for your order. We've received your request and will process it shortly.
          </p>

          {/* Order Info Card */}
          <Card className="p-6 mb-8 text-left">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-neutral-200">
              <div>
                <p className="text-sm text-neutral-500">Order ID</p>
                <p className="font-mono font-semibold text-neutral-800">{id}</p>
              </div>
              <Package className="w-8 h-8 text-primary-600" />
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-neutral-400 mt-0.5" />
                <div>
                  <p className="font-medium text-neutral-800">Confirmation Email Sent</p>
                  <p className="text-sm text-neutral-500">
                    We've sent an order confirmation to your email address with all the details.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-neutral-400 mt-0.5" />
                <div>
                  <p className="font-medium text-neutral-800">What's Next?</p>
                  <p className="text-sm text-neutral-500">
                    Our team will review your order and contact you within 24 hours to confirm details and delivery timeline.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="space-y-3">
            <Button asChild size="lg" className="w-full">
              <Link href={`/orders/${id}`}>
                View Order Details
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg" className="w-full">
              <Link href="/">
                <Home className="w-5 h-5 mr-2" />
                Back to Home
              </Link>
            </Button>
          </div>

          {/* Help Text */}
          <p className="mt-8 text-sm text-neutral-500">
            Have questions about your order?{' '}
            <Link href="/contact" className="text-primary-600 hover:text-primary-700 font-medium">
              Contact Support
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}