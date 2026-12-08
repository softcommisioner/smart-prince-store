import { MapPin, Phone, Mail, Clock } from "lucide-react";
import {
  DEFAULT_STORE_PAYMENT_DETAILS,
  STORE_BUSINESS_NAME,
  STORE_BUSINESS_TAGLINE,
  STORE_INFO,
  STORE_PAYMENT_EMAIL,
  STORE_PAYMENT_PHONE,
} from "../data/catalog";
import { PaymentDetailsPanel, type PaymentDetailGroup } from "./PaymentDetailsPanel";

const MAIN_STORE_PAYMENT_GROUP: PaymentDetailGroup = {
  id: "main-store",
  title: STORE_INFO.name,
  subtitle: "Main store bank transfer & mobile money details",
  paymentDetails: DEFAULT_STORE_PAYMENT_DETAILS,
  isDefaultStore: true,
  businessName: STORE_BUSINESS_NAME,
  tagline: STORE_BUSINESS_TAGLINE,
  contactPhone: STORE_PAYMENT_PHONE,
  contactEmail: STORE_PAYMENT_EMAIL,
};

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
              <p className="text-sm text-slate-600">Mon – Sat: 8:30 AM – 8:00 PM CAT</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FF5500] mb-2">
              Payment Info
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mb-2">
              Pay by bank transfer or mobile money.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Use the official {STORE_BUSINESS_NAME} accounts below for main-store orders. Tap copy
              on any account number, then send us the transfer receipt on WhatsApp. Items from
              independent sellers show that seller's own payout details at checkout.
            </p>
          </div>
          <div className="lg:col-span-7">
            <PaymentDetailsPanel
              groups={[MAIN_STORE_PAYMENT_GROUP]}
              heading="Official Store Accounts"
              description="Bank transfer details for Kigali Security Cameras Ltd."
            />
          </div>
        </div>
      </div>
    </section>
  );
}

