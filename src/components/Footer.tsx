import { STORE_INFO } from "../data/catalog";

interface FooterProps {
  onOpenAdmin: () => void;
  onSelectCategory: (category: string) => void;
  showAdminLink?: boolean;
}

export function Footer({ onOpenAdmin, onSelectCategory, showAdminLink = false }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          <div className="md:col-span-5">
            <p className="font-display text-lg font-extrabold text-white tracking-tight">
              {STORE_INFO.name}
            </p>
            <p className="text-sm text-slate-400 mt-2 max-w-sm leading-relaxed">
              Your local electronics, photography camera, and security hardware partner in Kigali,
              Rwanda. All prices displayed in FRW.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm">
            <p className="font-semibold text-white">Kigali Showroom &amp; Contact</p>
            <p className="text-slate-400">{STORE_INFO.address}</p>
            <p className="text-slate-400 font-mono tabular-nums">
              Call / WhatsApp: {STORE_INFO.phone}
            </p>
            <p className="text-slate-400">{STORE_INFO.email}</p>
          </div>

          <div className="md:col-span-3 space-y-2 text-sm">
            <p className="font-semibold text-white">Store Links</p>
            <div className="flex flex-col items-start gap-1.5 text-slate-400">
              <button
                type="button"
                onClick={() => onSelectCategory("Cameras")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Cameras &amp; Lenses
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory("Security Cameras")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Security Cameras
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory("Phones & Tablets")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Phones &amp; Tablets
              </button>
              {showAdminLink && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-[#FF5500] transition-colors cursor-pointer"
                >
                  Super Admin Console
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>Â© {new Date().getFullYear()} {STORE_INFO.name}. Kigali, Rwanda.</p>
          <p>All inventory stocked locally in Rwanda Â· FRW Currency</p>
        </div>
      </div>
    </footer>
  );
}

