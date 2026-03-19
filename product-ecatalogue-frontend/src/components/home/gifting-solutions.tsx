'use client';

import Link from 'next/link';
import {
  Package,
  PartyPopper,
  Sparkles,
  Gift,
  Leaf,
  Users,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface GiftingSolution {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  href: string;
}

const giftingSolutions: GiftingSolution[] = [
  {
    id: 'corporate-kits',
    title: 'Corporate Gift Kits',
    description: 'Curated corporate kits with premium products and branded merchandise for employee gifting and client appreciation.',
    icon: Package,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    href: '/corporates/gift-kits',
  },
  {
    id: 'festive-hampers',
    title: 'Festive Hampers',
    description: 'Seasonal and festival hampers with premium products and customized packaging for celebrations.',
    icon: PartyPopper,
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    href: '/corporates/festive-hampers',
  },
  {
    id: 'personalized',
    title: 'Personalized Gifts',
    description: 'Personalize products with custom branding, logos, and recipient details for memorable gifting.',
    icon: Sparkles,
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    href: '/corporates/personalized',
  },
  {
    id: 'experience-boxes',
    title: 'Experience Boxes',
    description: 'Curated experience boxes with premium products, accessories, and lifestyle items for gifting.',
    icon: Gift,
    iconBg: 'bg-pink-100',
    iconColor: 'text-pink-600',
    href: '/corporates/experience-boxes',
  },
  {
    id: 'sustainable',
    title: 'Sustainable Gifts',
    description: 'Eco-friendly gift options with sustainable products, carbon-neutral deliveries, and green packaging.',
    icon: Leaf,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    href: '/corporates/sustainable',
  },
  {
    id: 'bulk-packs',
    title: 'Bulk Corporate Packs',
    description: 'Cost-effective bulk gifting solutions for large employee distributions, events, and milestone celebrations.',
    icon: Users,
    iconBg: 'bg-teal-100',
    iconColor: 'text-teal-600',
    href: '/corporates/bulk-packs',
  },
];

function SolutionCard({ solution }: { solution: GiftingSolution }) {
  const Icon = solution.icon;

  return (
    <Card className="group p-6 hover:shadow-xl hover:border-primary-200 transition-all duration-300">
      {/* Icon */}
      <div
        className={cn(
          'w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110',
          solution.iconBg
        )}
      >
        <Icon className={cn('w-7 h-7', solution.iconColor)} />
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-neutral-800 mb-2 group-hover:text-primary-600 transition-colors">
        {solution.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-neutral-500 mb-4 line-clamp-3">
        {solution.description}
      </p>

      {/* Actions */}
      <div className="flex gap-2">
        <Link href={solution.href} className="flex-1">
          <Button variant="default" size="sm" className="w-full rounded-lg">
            Choose
          </Button>
        </Link>
        <Link href={`${solution.href}?customize=true`}>
          <Button variant="outline" size="sm" className="rounded-lg">
            Customize
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export function GiftingSolutionsSection() {
  return (
    <section className="py-10 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold text-neutral-800 mb-4">
            Product <span className="text-primary-600">Gifting Solutions</span>
          </h2>
          <p className="text-neutral-500 text-lg">
            Comprehensive gifting solutions for businesses of all sizes. 
            From employee rewards to client appreciation.
          </p>
        </div>

        {/* Solutions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {giftingSolutions.map((solution) => (
            <SolutionCard key={solution.id} solution={solution} />
          ))}
        </div>

        {/* CTA */}
        <div className="mt-10 md:mt-12 text-center">
          <Link href="/corporates">
            <Button size="lg" variant="default" className="rounded-full">
              Explore Corporate Solutions
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
