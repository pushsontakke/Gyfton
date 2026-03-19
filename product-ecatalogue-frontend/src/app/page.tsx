import { Header, Footer } from '@/components/layout';
import {
  HeroCarousel,
  CategoriesSection,
  FeaturedProductsSection,
  GiftingSolutionsSection,
  StatsSection,
} from '@/components/home';
import ProductsPage from './products/page';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Carousel */}
        {/* <HeroCarousel /> */}

        {/* Categories */}
        <CategoriesSection />

        {/* Featured Products */}
        <FeaturedProductsSection />

        {/* Stats */}
        {/* <StatsSection /> */}

        {/* Gifting Solutions */}
        <GiftingSolutionsSection />
      </main>

      <Footer />
    </div>
  );
}
