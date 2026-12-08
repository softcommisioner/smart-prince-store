import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { STORE_INFO } from "../data/catalog";

interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  imageAlt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "photo-camera",
    kicker: "Capture Every Moment",
    title: "DSLR & Mirrorless Cameras",
    description:
      "We rent cameras at a great price along with their photography accessories, such as tripods, lighting, and more. We also sell them at a great price, with genuine stock ready in Kigali.",
    category: "Cameras",
    imageUrl: "/src/assets/images/hero_slide_dslr_dark_1796507068835.jpg",
    imageAlt: "Professional DSLR and mirrorless camera for photography",
  },
  {
    id: "ptz-security-camera",
    kicker: "360° Coverage. Smart Tracking.",
    title: "PTZ Security Cameras",
    description:
      "Protect your home or business with smart PTZ cameras. We also provide professional CCTV installation services for our customers because we have a dedicated team for it.",
    category: "Security Cameras",
    imageUrl: "/src/assets/images/product_security_camera_1796506150502.jpg",
    imageAlt: "PTZ security camera for smart outdoor and indoor monitoring",
  },
  {
    id: "premium-headphones",
    kicker: "Immersive Sound. Everyday Comfort.",
    title: "Premium Headphones",
    description:
      "Original headphones and audio gear with rich sound, clear calls, and trusted warranty support in Rwanda.",
    category: "Electronics",
    imageUrl: "/src/assets/images/hero_electronics_showcase_1796506149406.jpg",
    imageAlt: "Premium headphones and electronics showcase at PRINCE ONLINE STORE",
  },
  {
    id: "latest-iphone",
    kicker: "Original. Sealed. In Kigali.",
    title: "Latest iPhones",
    description:
      "Shop genuine iPhones with local warranty, FRW pricing, and fast delivery or pickup from PRINCE ONLINE STORE.",
    category: "Phones & Tablets",
    imageUrl: "/src/assets/images/hero_slide_iphone_dark_1796507069106.jpg",
    imageAlt: "Latest flagship iPhone displayed in a premium dark studio setting",
  },
  {
    id: "modern-laptops",
    kicker: "Power for Work, School & Creativity",
    title: "Modern Laptops",
    description:
      "Fast, reliable laptops for creators, professionals, and students - genuine, priced in FRW, and available locally.",
    category: "Laptops & Computers",
    imageUrl: "/src/assets/images/hero_slide_laptop_dark_1796507069219.jpg",
    imageAlt: "Modern premium laptop displayed in a dark studio setting",
  },
];

interface HeroSectionProps {
  onSelectCategory: (category: string) => void;
}

export function HeroSection({ onSelectCategory }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goNext = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null) return;
    const end = event.changedTouches[0]?.clientX ?? start;
    const delta = end - start;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  return (
    <section id="top" className="bg-slate-950">
      <div
        className="relative w-full min-h-[520px] sm:min-h-[600px] lg:min-h-[720px] overflow-hidden bg-slate-950"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-roledescription="carousel"
        aria-label="PRINCE ONLINE STORE featured products"
      >
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === activeSlide;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <img
                src={slide.imageUrl}
                alt={slide.imageAlt}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[7000ms] ease-out ${
                  isActive ? "scale-105" : "scale-100"
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-slate-950/15"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-slate-950/25"
              />

              <div className="relative z-10 h-full max-w-7xl mx-auto px-5 sm:px-10 lg:px-8 flex items-center">
                <div
                  className={`max-w-xl py-20 sm:py-24 lg:py-28 transition-all duration-700 ${
                    isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                >
                  <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-[#FF7A45] mb-3">
                    <span className="w-7 h-px bg-[#FF5500]" aria-hidden="true" />
                    {slide.kicker}
                  </p>

                  <h1
                    className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.08] mb-3 sm:mb-4"
                    style={{ textWrap: "balance" }}
                  >
                    {slide.title}
                  </h1>

                  <p className="text-xs sm:text-sm md:text-base text-slate-200/90 leading-relaxed max-w-lg mb-5 sm:mb-7 line-clamp-2 sm:line-clamp-none">
                    {slide.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => onSelectCategory(slide.category)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 bg-[#FF5500] hover:bg-[#E64D00] text-white text-sm font-semibold rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-[#FF5500]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>Shop Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <a
                      href={STORE_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-medium rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 backdrop-blur-sm"
                    >
                      <MessageCircle className="w-4 h-4 text-[#FF7A45]" />
                      <span className="sm:hidden">WhatsApp</span>
                      <span className="hidden sm:inline tabular-nums font-mono text-xs sm:text-sm">
                        {STORE_INFO.phone}
                      </span>
                    </a>
                  </div>

                  <p className="hidden sm:block mt-7 text-xs text-slate-300/80">
                    {STORE_INFO.name} · {STORE_INFO.address}
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 hidden md:flex w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/35 hover:bg-[#FF5500] text-white border border-white/20 backdrop-blur-md items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 hidden md:flex w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/35 hover:bg-[#FF5500] text-white border border-white/20 backdrop-blur-md items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="absolute bottom-6 sm:bottom-8 left-0 right-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Choose slide">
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
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isCurrent ? "w-10 bg-[#FF5500]" : "w-2.5 bg-white/40 hover:bg-white/75"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Play slideshow" : "Pause slideshow"}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-black/30 hover:bg-black/45 border border-white/15 text-white text-xs font-medium backdrop-blur-md transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{isPaused ? "Play" : "Pause"}</span>
            </button>
          </div>
        </div>

        <div className="absolute top-5 right-4 sm:right-8 z-20 text-white/80 text-xs font-mono tabular-nums bg-black/20 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1.5">
          <span className="text-white font-semibold">{String(activeSlide + 1).padStart(2, "0")}</span>
          <span className="mx-1 text-white/50">/</span>
          <span>{String(HERO_SLIDES.length).padStart(2, "0")}</span>
        </div>
      </div>

      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-sm font-semibold text-slate-900">Same-Day Kigali Delivery</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Free courier in Kigali on orders from 300,000 FRW.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Camera Rental & Gear</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Rent cameras, lenses, lights, tripods, and accessories in Kigali.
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
