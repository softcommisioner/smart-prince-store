import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { STORE_INFO } from "../data/catalog";

export function LocalDeliverySection() {
  return (
    <section id="delivery-section" className="bg-white border-t border-slate-200 py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-3">
              Visit our Kigali showroom or book same-day local dispatch.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Every camera, smartphone, laptop, and security kit listed at PRINCE ONLINE STORE is
              physically stocked in Kigali. Test devices in person before paying, or order online
              for rapid rider delivery across Gasabo, Kicukiro, Nyarugenge, and all Rwanda
              provinces.
            </p>
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-[#FF5500] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              Chat on WhatsApp ({STORE_INFO.phone})
            </a>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl">
              <MapPin className="w-5 h-5 text-[#FF5500] mb-3" />
              <h3 className="font-display text-sm font-bold text-slate-900 mb-1">Store Address</h3>
              <p className="text-sm text-slate-600">{STORE_INFO.address}</p>
            </div>

            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl">
              <Phone className="w-5 h-5 text-[#FF5500] mb-3" />
              <h3 className="font-display text-sm font-bold text-slate-900 mb-1">
                Call &amp; WhatsApp
              </h3>
              <p className="font-mono text-sm text-slate-600 tabular-nums">{STORE_INFO.phone}</p>
            </div>

            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl">
              <Mail className="w-5 h-5 text-[#FF5500] mb-3" />
              <h3 className="font-display text-sm font-bold text-slate-900 mb-1">Store Email</h3>
              <p className="text-sm text-slate-600 break-all">{STORE_INFO.email}</p>
            </div>

            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl">
              <Clock className="w-5 h-5 text-[#FF5500] mb-3" />
              <h3 className="font-display text-sm font-bold text-slate-900 mb-1">Dispatch Hours</h3>
              <p className="text-sm text-slate-600">Mon â€“ Sat: 8:30 AM â€“ 8:00 PM CAT</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

