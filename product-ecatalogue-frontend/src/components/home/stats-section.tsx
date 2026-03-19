import { Building2, Users, Gift, TrendingUp, Shield, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Stat {
  value: string;
  label: string;
  icon: React.ElementType;
}

const stats: Stat[] = [
  {
    value: '500+',
    label: 'Products Available',
    icon: Building2,
  },
  {
    value: '10K+',
    label: 'Corporate Clients',
    icon: Users,
  },
  {
    value: '1M+',
    label: 'Gifts Delivered',
    icon: Gift,
  },
  {
    value: '98%',
    label: 'Customer Satisfaction',
    icon: TrendingUp,
  },
];

interface Feature {
  title: string;
  description: string;
  icon: React.ElementType;
}

const features: Feature[] = [
  {
    title: 'Secure Transactions',
    description: 'Bank-grade security for all your gift card purchases and transfers.',
    icon: Shield,
  },
  {
    title: 'Instant Delivery',
    description: "Digital gift cards delivered to recipient's inbox within seconds.",
    icon: Zap,
  },
];

export function StatsSection() {
  return (
    <section className="py-12 md:py-20 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-white blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-white blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-12 md:mb-16">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="text-center animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="inline-flex items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/20 backdrop-blur-sm mb-4">
                  <Icon className="w-7 h-7 md:w-8 md:h-8 text-white" />
                </div>
                <div className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-1">
                  {stat.value}
                </div>
                <div className="text-sm md:text-base text-white/80">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Features Row */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-4"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold mb-0.5">{feature.title}</h4>
                  <p className="text-sm text-white/70">{feature.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
