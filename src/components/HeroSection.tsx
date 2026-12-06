import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { STORE_INFO } from "../data/catalog";

interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  tag: string;
  category: string;
  imageUrl: string;
  imageAlt: string;
}

interface QuickThumbnail {
  slideIndex: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "dslr-cameras",
    kicker: "High-Performance Digital Cameras",
    title: "Pro DSLR & Digital Cameras",
    tag: "Weekend Discount / Up to 15% OFF",
    category: "Cameras",
    imageUrl: "/src/assets/images/hero_slide_dslr_dark_1796507068835.jpg",
    imageAlt: "Pro DSLR and mirrorless digital camera with large telephoto zoom lens",
  },
  {
    id: "security-cameras",
    kicker: "Advanced Surveillance",
    title: "4K Security & CCTV Cameras",
    tag: "Indoor & Outdoor Smart Systems",
    category: "Security Cameras",
    imageUrl: "/src/assets/images/hero_slide_cctv_dark_1796507067608.jpg",
    imageAlt: "High-tech 4K outdoor smart security CCTV camera system",
  },
  {
    id: "premium-laptops",
    kicker: "Next-Gen Performance",
    title: "Ultra-Slim Premium Laptops",
    tag: "Top brands for creators & pros",
    category: "Laptops & Computers",
    imageUrl: "/src/assets/images/hero_slide_laptop_dark_1796507069219.jpg",
    imageAlt: "Ultra-slim anodized premium laptop opened at a side angle",
  },
  {
    id: "latest-iphones",
    kicker: "Now In Stock",
    title: "Latest iPhones & Flagships",
    tag: "Guaranteed originals with local delivery",
    category: "Phones & Tablets",
    imageUrl: "/src/assets/images/hero_slide_iphone_dark_1796507069106.jpg",
    imageAlt: "Latest flagship titanium iPhone Pro Max shown front and back",
  },
];

const QUICK_THUMBNAILS: QuickThumbnail[] = [
  {
    slideIndex: 1,
    title: "Security Cameras",
    subtitle: "4K CCTV & Solar PTZ",
    imageUrl: "/src/assets/images/hero_slide_cctv_dark_1796507067608.jpg",
    imageAlt: "Security Cameras preview",
  },
  {
    slideIndex: 2,
    title: "Premium Laptops",
    subtitle: "Creator & Pro Ultrabooks",
    imageUrl: "/src/assets/images/hero_slide_laptop_dark_1796507069219.jpg",
    imageAlt: "Premium Laptops preview",
  },
  {
    slideIndex: 3,
    title: "Latest iPhones",
    subtitle: "Original Kigali Stock",
    imageUrl: "/src/assets/images/hero_slide_iphone_dark_1796507069106.jpg",
    imageAlt: "Latest iPhones preview",
  },
];

interface HeroSectionProps {
  onSelectCategory: (category: string) => void;
}

export function HeroSection({ onSelectCategory }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goNext = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, activeSlide]);

  return (
    <section id="top" className="bg-slate-50">
      {/* Main Dark Studio Interactive Carousel */}
      <div
        className="relative h-[500px] sm:h-[520px] lg:h-[540px] overflow-hidden bg-gradient-to-br from-[#070B14] via-[#0F172A] to-[#090E1A]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        aria-roledescription="carousel"
        aria-label="Featured electronics showcase"
      >
        {/* Subtle Dark Studio Spotlight Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 74% 46%, rgba(255, 85, 0, 0.16) 0%, rgba(30, 41, 59, 0.25) 38%, rgba(7, 11, 20, 0) 70%)",
          }}
        />

        {/* Slides Track */}
        <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {HERO_SLIDES.map((slide, index) => {
            const isActive = index === activeSlide;
            const offset = index - activeSlide;

            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16 pt-6 sm:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive
                    ? "opacity-100 translate-x-0 pointer-events-auto z-10"
                    : offset < 0
                      ? "opacity-0 -translate-x-8 pointer-events-none z-0"
                      : "opacity-0 translate-x-8 pointer-events-none z-0"
                }`}
              >
                {/* Left Typography Column */}
                <div className="lg:col-span-6 flex flex-col justify-center text-left max-w-xl">
                  <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#FF6B2B] mb-2.5">
                    {slide.kicker}
                  </p>

                  <h1
                    className="font-display text-3xl sm:text-4xl lg:text-[48px] font-extrabold tracking-tight text-white leading-[1.08] mb-3.5"
                    style={{ textWrap: "balance" }}
                  >
                    {slide.title}
                  </h1>

                  <p className="text-sm sm:text-base font-medium text-slate-300 mb-6">
                    {slide.tag}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => onSelectCategory(slide.category)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>Shop Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <a
                      href={STORE_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex items-center gap-2 px-4 py-3 bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4 text-[#FF6B2B]" />
                      <span className="tabular-nums font-mono text-xs sm:text-sm">
                        {STORE_INFO.phone}
                      </span>
                    </a>
                  </div>
                </div>

                {/* Right Studio Product Image */}
                <div className="lg:col-span-6 hidden sm:flex items-center justify-center h-full">
                  <div className="relative w-full max-w-[520px] aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 bg-[#0B1221] shadow-2xl">
                    <img
                      src={slide.imageUrl}
                      alt={slide.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out"
                      style={{
                        transform: isActive ? "scale(1)" : "scale(1.04)",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B14]/45 via-transparent to-transparent"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Left & Right Navigation Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-900/75 hover:bg-[#FF5500] text-white border border-white/15 backdrop-blur-md flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-900/75 hover:bg-[#FF5500] text-white border border-white/15 backdrop-blur-md flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom-Center Slide Indicator Dots */}
        <div
          className="absolute bottom-14 sm:bottom-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
          role="tablist"
          aria-label="Choose hero slide"
        >
          {HERO_SLIDES.map((slide, index) => {
            const isCurrent = index === activeSlide;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Show slide ${index + 1}: ${slide.title}`}
                onClick={() => setActiveSlide(index)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isCurrent
                    ? "w-7 bg-[#FF5500]"
                    : "w-2 bg-white/35 hover:bg-white/65"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom Overlap: 3 Quick Navigation Thumbnail Cards */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-11">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          {QUICK_THUMBNAILS.map((thumb) => {
            const isSelected = activeSlide === thumb.slideIndex;
            return (
              <button
                key={thumb.title}
                type="button"
                onClick={() => setActiveSlide(thumb.slideIndex)}
                className={`group text-left p-3 sm:p-3.5 rounded-xl bg-gradient-to-r from-[#0F172A]/95 via-[#16213A]/92 to-[#0F172A]/95 backdrop-blur-md border transition-all duration-200 flex items-center gap-3.5 cursor-pointer shadow-lg ${
                  isSelected
                    ? "border-[#FF5500] ring-1 ring-[#FF5500]/60 -translate-y-0.5"
                    : "border-white/15 hover:border-white/35 hover:-translate-y-0.5"
                }`}
              >
                <div className="w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden bg-slate-950 border border-white/10 shrink-0">
                  <img
                    src={thumb.imageUrl}
                    alt={thumb.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-white truncate">
                    {thumb.title}
                  </p>
                  <p className="text-xs text-slate-300 truncate mt-0.5">{thumb.subtitle}</p>
                </div>
                <span
                  aria-hidden="true"
                  className={`text-xs font-semibold shrink-0 transition-colors ${
                    isSelected ? "text-[#FF6B2B]" : "text-slate-400 group-hover:text-white"
                  }`}
                >
                  View
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Store Guarantee Strip */}
      <div className="bg-white border-b border-slate-200 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-sm font-semibold text-slate-900">Same-Day Kigali Delivery</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Free courier in Kigali on orders from 300,000 FRW.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">All-Rwanda Dispatch</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Next-day express delivery to Musanze, Rubavu, Huye, and Rusizi.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Pay on Delivery</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Cash, MTN MoMo, or Airtel Money verified upon handover.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Kigali Showroom Pickup</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect gear in person at {STORE_INFO.address}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
