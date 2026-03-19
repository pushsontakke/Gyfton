import Link from 'next/link';
import Image from 'next/image';
import { Gift } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-white/20 blur-3xl" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo.PNG"
              alt="Company logo"
              width={120}
              height={32}
              priority
              className="h-14 w-auto"
            />
          </Link>

          {/* Main Content */}
          <div className="max-w-md">
            <h1 className="text-4xl font-display font-bold text-white mb-6">
              Premium Corporate Gifting Made Simple
            </h1>
            <p className="text-lg text-white/80 mb-8">
              Join 10,000+ companies who trust Gyfton for their corporate gifting needs.
              Quality products, competitive pricing, and seamless delivery.
            </p>

            {/* Features */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-white text-sm font-bold">✓</span>
                </div>
                <span className="text-white/90">500+ Premium Products</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-white text-sm font-bold">✓</span>
                </div>
                <span className="text-white/90">Pan India Delivery</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-white text-sm font-bold">✓</span>
                </div>
                <span className="text-white/90">Custom Branding Options</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-sm text-white/60">
            © {new Date().getFullYear()} Gyfton. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8">
            <Link href="/" className="flex items-center gap-2 justify-center">
              <Image
              src="/Gyfton-logo.png"
              alt="Company logo"
              width={120}
              height={32}
              priority
              className="h-14 w-auto"
            />
            </Link>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}