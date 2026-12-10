import { useState } from "react";
import {
  Building2,
  Check,
  Copy,
  CreditCard,
  Mail,
  MessageCircle,
} from "lucide-react";
import type { PaymentDetails } from "../types/store";
import { BankLogo, bankKeyFromName } from "./BankLogos";

export interface PaymentDetailGroup {
  id: string;
  title: string;
  subtitle?: string | null;
  paymentDetails: PaymentDetails | null;
  isDefaultStore?: boolean;
  contactPhone?: string;
  contactEmail?: string;
  businessName?: string;
  tagline?: string;
}

function whatsappHref(phone?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  return digits.startsWith("0") ? `https://wa.me/250${digits.slice(1)}` : `https://wa.me/${digits}`;
}

export function CopyValue({
  label,
  value,
  copyValue,
}: {
  label: string;
  value: string;
  copyValue?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = copyValue ?? value;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-slate-400">{label}</p>
        <p className="text-sm font-semibold text-slate-900 break-all">{value}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
          copied
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        }`}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function GroupCard({ group }: { group: PaymentDetailGroup }) {
  const details = group.paymentDetails;
  const banks = details?.bankAccounts ?? [];
  const momo = details?.mobileMoney ?? null;
  const hasDetails = banks.length > 0 || Boolean(momo);
  const wa = whatsappHref(group.contactPhone);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
      <div className="flex items-start gap-2">
        {group.isDefaultStore ? (
          <Building2 className="w-4 h-4 text-[#FF5500] mt-0.5 shrink-0" />
        ) : (
          <CreditCard className="w-4 h-4 text-[#FF5500] mt-0.5 shrink-0" />
        )}
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 break-words">{group.title}</p>
          {group.subtitle && (
            <p className="text-[11px] text-slate-500 mt-0.5 break-words">{group.subtitle}</p>
          )}
          {group.businessName && (
            <p className="text-[11px] font-medium text-slate-600 mt-0.5">{group.businessName}</p>
          )}
          {group.tagline && (
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#FF5500] mt-0.5">
              {group.tagline}
            </p>
          )}
        </div>
      </div>

      {hasDetails ? (
        <div className="mt-3 space-y-2">
          {banks.map((bank, index) => (
            <div key={`${group.id}-bank-${index}`} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                <span className="inline-flex items-center gap-2 min-w-0">
                  <BankLogo
                    bank={bankKeyFromName(bank.bankName)}
                    className="w-6 h-6 shrink-0"
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-800 break-words">
                    {bank.bankName}
                  </span>
                </span>
                <span className="text-[10px] text-slate-500 shrink-0">{bank.accountName}</span>
              </div>
              <CopyValue label="Account number" value={bank.accountNumber} />
            </div>
          ))}
          {momo && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5">
                <BankLogo bank="momo" className="w-6 h-6 shrink-0" />
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-900">
                  {momo.provider}
                </span>
                <span className="ml-auto text-[10px] text-slate-600">{momo.accountName}</span>
              </div>
              <CopyValue label="Mobile money number" value={momo.number} />
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2.5">
          <p className="text-xs text-slate-500 leading-relaxed">
            This seller has not added payout details yet. Contact the seller before sending payment.
          </p>
          {(wa || group.contactPhone) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp seller
                </a>
              )}
              <span className="inline-flex items-center text-xs text-slate-600">
                {group.contactPhone}
              </span>
            </div>
          )}
        </div>
      )}

      {(group.contactPhone || group.contactEmail) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          {group.contactPhone && (
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              {group.contactPhone}
            </span>
          )}
          {group.contactEmail && (
            <span className="inline-flex items-center gap-1.5 break-all">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              {group.contactEmail}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function PaymentDetailsPanel({
  groups,
  heading = "Payment Details",
  description,
}: {
  groups: PaymentDetailGroup[];
  heading?: string;
  description?: string;
}) {
  if (groups.length === 0) return null;
  return (
    <div className="space-y-2.5">
      <div>
        <h4 className="text-sm font-bold text-slate-900">{heading}</h4>
        {description && <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>}
      </div>
      <div className="space-y-2.5">
        {groups.map((group) => (
          <GroupCard key={group.id} group={group} />
        ))}
      </div>
    </div>
  );
}
