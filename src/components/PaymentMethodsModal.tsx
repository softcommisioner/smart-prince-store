import { useEffect } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Smartphone,
  X,
} from "lucide-react";
import {
  DEFAULT_STORE_BANK_ACCOUNTS,
  DEFAULT_STORE_MOBILE_MONEY,
  STORE_BUSINESS_NAME,
  STORE_BUSINESS_TAGLINE,
  STORE_INFO,
} from "../data/catalog";
import { BankLogo, bankKeyFromName } from "./BankLogos";
import { CopyValue } from "./PaymentDetailsPanel";

interface PaymentMethodsModalProps {
  open: boolean;
  onClose: () => void;
}

function buildUssd(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("250")) digits = `0${digits.slice(3)}`;
  else if (!digits.startsWith("0")) digits = `0${digits}`;
  return `*182*1*1*${digits}#`;
}

export function PaymentMethodsModal({ open, onClose }: PaymentMethodsModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const momo = DEFAULT_STORE_MOBILE_MONEY;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-methods-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FF5500]/10 text-[#FF5500] shrink-0">
              <CreditCard className="w-5 h-5" />
            </span>
            <div>
              <h2 id="payment-methods-title" className="font-display text-lg font-bold text-slate-900">
                Payment Methods
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Official {STORE_BUSINESS_NAME} accounts — tap copy, then send the receipt on
                WhatsApp.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment methods"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#C2410C]">
              <CheckCircle2 className="w-4 h-4" />
              {STORE_BUSINESS_TAGLINE}
            </div>
            <p className="text-sm font-semibold text-slate-900 mt-1">{STORE_BUSINESS_NAME}</p>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2.5">
              <Building2 className="w-4 h-4 text-[#FF5500]" /> Bank Transfer
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEFAULT_STORE_BANK_ACCOUNTS.map((bank) => (
                <div
                  key={bank.accountNumber}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <BankLogo bank={bankKeyFromName(bank.bankName)} className="w-11 h-11 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{bank.bankName}</p>
                      <p className="text-[11px] text-slate-500 truncate">{bank.accountName}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <CopyValue label="Account number" value={bank.accountNumber} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {momo && (
            <div>
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2.5">
                <Smartphone className="w-4 h-4 text-[#FF5500]" /> Mobile Money
              </h3>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <div className="flex items-center gap-3">
                  <BankLogo bank="momo" className="w-11 h-11 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">{momo.provider}</p>
                    <p className="text-[11px] text-slate-600">{momo.accountName}</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <CopyValue label="Mobile number" value={momo.number} />
                  <CopyValue label="USSD code" value={buildUssd(momo.number)} />
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              After paying, send the transfer or MoMo confirmation to our WhatsApp so dispatch can
              confirm your order.
            </p>
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp {STORE_INFO.phone}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
