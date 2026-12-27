import { HomeHeader } from '@/components/home/HomeHeader';
import { HomeHero } from '@/components/home/HomeHero';
import { HomeFeatures } from '@/components/home/HomeFeatures';
import { HomeLevels } from '@/components/home/HomeLevels';
import { HomeWhy } from '@/components/home/HomeWhy';
import { HomePopularLessons } from '@/components/home/HomePopularLessons';
import { HomeVocabulary } from '@/components/home/HomeVocabulary';
import { HomeTranslator } from '@/components/home/HomeTranslator';
import { HomeProgressSection } from '@/components/home/HomeProgressSection';
import { HomeFaq } from '@/components/home/HomeFaq';
import { HomeFinalCta } from '@/components/home/HomeFinalCta';
import { HomeFooter } from '@/components/home/HomeFooter';

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <HomeHeader />
      <main>
        <HomeHero />
        <HomeFeatures />
        <HomeLevels />
        <HomeWhy />
        <HomePopularLessons />
        <HomeVocabulary />
        <HomeTranslator />
        <HomeProgressSection />
        <HomeFaq />
        <HomeFinalCta />
      </main>
      <HomeFooter />
    </div>
  );
}
