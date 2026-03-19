'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  badge?: string;
  badgeColor?: string;
  imageUrl: string;
  backgroundColor: string;
}

// Demo slides - these would come from your backend/CMS
const heroSlides: HeroSlide[] = [
  {
    id: '1',
    title: 'Premium Corporate Gifting',
    subtitle: 'Curated gift solutions for employees, clients & partners',
    ctaText: 'Explore Products',
    ctaLink: '/products',
    badge: 'TRUSTED BY 10K+ COMPANIES',
    badgeColor: 'bg-secondary-400 text-neutral-900',
    imageUrl: '/images/hero/corporate-gifts.jpg',
    backgroundColor: 'from-primary-600 via-primary-700 to-primary-800',
  },
  {
    id: '2',
    title: 'Festival Season Sale',
    subtitle: 'Up to 20% off on bulk orders for Diwali & New Year',
    ctaText: 'View Offers',
    ctaLink: '/offers',
    badge: 'LIMITED TIME',
    badgeColor: 'bg-error-500 text-white',
    imageUrl: '/images/hero/festival-gifts.jpg',
    backgroundColor: 'from-orange-500 via-red-500 to-pink-500',
  },
  {
    id: '3',
    title: 'Partner Product Catalogue',
    subtitle: 'Titan, Skechers, Wangari & 500+ premium products',
    ctaText: 'Browse Products',
    ctaLink: '/products',
    badge: '500+ PRODUCTS',
    badgeColor: 'bg-primary-500 text-white',
    imageUrl: '/images/hero/brands-banner.jpg',
    backgroundColor: 'from-sky-500 via-blue-600 to-indigo-700',
  },
];

export function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 30 },
    [Autoplay({ delay: 5000, stopOnInteraction: false })]
  );
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([]);

  const scrollPrev = React.useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = React.useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const scrollTo = React.useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi]
  );

  const onSelect = React.useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section className="relative w-full overflow-hidden">
      {/* Carousel Container */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {heroSlides.map((slide) => (
            <div
              key={slide.id}
              className="relative flex-[0_0_100%] min-w-0"
            >
              {/* Gradient Background */}
              <div
                className={cn(
                  'relative h-[300px] sm:h-[400px] md:h-[450px] lg:h-[500px] w-full bg-gradient-to-r',
                  slide.backgroundColor
                )}
              >
                {/* Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
                  <div className="relative z-10 max-w-xl text-white">
                    {/* Badge */}
                    {slide.badge && (
                      <span
                        className={cn(
                          'inline-block px-4 py-1.5 rounded-full text-sm font-bold mb-4',
                          slide.badgeColor
                        )}
                      >
                        {slide.badge}
                      </span>
                    )}

                    {/* Title */}
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4 leading-tight">
                      {slide.title}
                    </h1>

                    {/* Subtitle */}
                    <p className="text-lg sm:text-xl md:text-2xl opacity-90 mb-6 md:mb-8">
                      {slide.subtitle}
                    </p>

                    {/* CTA Button */}
                    <Link href={slide.ctaLink}>
                      <Button
                        size="lg"
                        variant="secondary"
                        className="rounded-full font-bold shadow-xl hover:shadow-2xl"
                      >
                        {slide.ctaText}
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute right-0 top-0 h-full w-1/2 hidden md:block">
                  {/* Placeholder for promotional images */}
                  <div className="absolute right-8 lg:right-16 top-1/2 -translate-y-1/2 w-[300px] lg:w-[400px] h-[300px] lg:h-[400px] rounded-3xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <div className="text-white/40 text-center p-8">
                      <p className="text-sm">Banner Image</p>
                      <p className="text-xs opacity-60">({slide.imageUrl})</p>
                    </div>
                  </div>
                </div>

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={scrollPrev}
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-white/90 hover:bg-white shadow-lg transition-all hover:scale-110"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-neutral-700" />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-white/90 hover:bg-white shadow-lg transition-all hover:scale-110"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-neutral-700" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {scrollSnaps.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollTo(index)}
            className={cn(
              'w-2.5 h-2.5 rounded-full transition-all duration-300',
              index === selectedIndex
                ? 'bg-white w-8'
                : 'bg-white/50 hover:bg-white/75'
            )}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
