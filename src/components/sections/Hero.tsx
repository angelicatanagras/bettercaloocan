import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ArrowRight, Mail } from 'lucide-react';
import { Text } from '../ui/Text';
import HeroSearchCard from './HeroSearchCard';

const PHOTO_CREDIT = {
  author: 'Ralff Nestor Nacor',
  source:
    'https://commons.wikimedia.org/wiki/File:Bonifacio_Monument_%26_Jeepneys,_Caloocan,_May_2026.jpg',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
};

export default function Hero() {
  const { t } = useTranslation();
  return (
    <section className="relative isolate overflow-hidden bg-primary-900 text-white">
      {/* Background photo: the Bonifacio Monument (Monumento) */}
      <img
        src="/images/hero-monumento.jpg"
        srcSet="/images/hero-monumento-1200.jpg 1200w, /images/hero-monumento.jpg 2000w"
        sizes="100vw"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[72%_100%]"
      />
      {/* Maroon overlay: solid behind the text, clear over the monument */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-primary-900/95 via-primary-900/85 to-primary-900/55 lg:via-primary-900/70 lg:to-primary-900/0 [mask-image:linear-gradient(to_bottom,black_70%,rgb(0_0_0/0.3)_88%)] lg:[mask-image:linear-gradient(to_bottom,black_55%,rgb(0_0_0/0.3)_85%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-primary-900/30 via-transparent to-transparent"
      />

      <div className="container relative mx-auto px-4 pt-14 pb-52 md:pt-20 md:pb-56">
        <div className="max-w-xl animate-fade-in">
          <h1 className="font-logo font-extrabold leading-[1.02] tracking-tight">
            <span className="block text-xl font-semibold text-white/75 md:text-2xl">
              Welcome to
            </span>
            <span className="block text-4xl md:text-5xl lg:text-6xl">
              Better<span className="text-[#e0a526]">Caloocan</span>
            </span>
          </h1>
          <p className="mt-3 font-heading text-sm font-semibold uppercase tracking-widest text-[#f0c55e]">
            Cradle of the Katipunan · Metro Manila
          </p>
          <Text className="mt-4 max-w-md text-white/85">
            {t('hero.subtitle')}
          </Text>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-md bg-accent-500 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-400 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-300"
            >
              Browse all services
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/government/departments/executive"
              className="inline-flex items-center gap-2 rounded-md border border-white/50 bg-black/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-white/80 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Mail className="h-4 w-4" />
              Contact Us
            </Link>
          </div>

          <div className="mt-8">
            <HeroSearchCard />
          </div>
        </div>
      </div>

      <p className="absolute right-4 bottom-[88px] z-10 text-[11px] text-white/70 md:bottom-[104px]">
        Photo:{' '}
        <a
          href={PHOTO_CREDIT.source}
          title="Original photo on Wikimedia Commons (cropped and tinted here)"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-white"
        >
          {PHOTO_CREDIT.author}
        </a>
        ,{' '}
        <a
          href={PHOTO_CREDIT.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-white"
        >
          {PHOTO_CREDIT.license}
        </a>
        , via Wikimedia Commons
      </p>

      {/* Layered waves in the logo's colours, ending in the stats bar maroon */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-20 w-full md:h-24"
      >
        <path
          fill="#e0a526"
          fillOpacity="0.55"
          d="M0 34C180 70 360 96 620 82S1060 18 1260 14 1440 30 1440 30V120H0Z"
        />
        <path
          className="fill-primary-600"
          fillOpacity="0.9"
          d="M0 58C210 92 420 110 680 96S1080 40 1270 38 1440 54 1440 54V120H0Z"
        />
        <path
          className="fill-primary-900"
          d="M0 84C230 108 450 120 700 112S1090 72 1280 70 1440 80 1440 80V120H0Z"
        />
      </svg>
    </section>
  );
}
