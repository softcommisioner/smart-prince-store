import { CreditCard, Smartphone } from "lucide-react";
import { BANK_NAME_OPTIONS, MOMO_PROVIDER_OPTIONS } from "../data/catalog";
import type { PaymentDetails } from "../types/store";

export interface PaymentFormValue {
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  momoProvider: string;
  momoNumber: string;
  momoAccountName: string;
}

export const EMPTY_PAYMENT_FORM: PaymentFormValue = {
  bankName: "",
  bankAccountNumber: "",
  bankAccountName: "",
  momoProvider: "MTN MoMo",
  momoNumber: "",
  momoAccountName: "",
};

export function paymentDetailsToForm(details?: PaymentDetails | null): PaymentFormValue {
  const bank = details?.bankAccounts?.[0];
  return {
    bankName: bank?.bankName ?? "",
    bankAccountNumber: bank?.accountNumber ?? "",
    bankAccountName: bank?.accountName ?? "",
    momoProvider: details?.mobileMoney?.provider ?? "MTN MoMo",
    momoNumber: details?.mobileMoney?.number ?? "",
    momoAccountName: details?.mobileMoney?.accountName ?? "",
  };
}

export function paymentFormToDetails(value: PaymentFormValue): PaymentDetails {
  const bankName = value.bankName.trim();
  const accountNumber = value.bankAccountNumber.trim();
  const accountName = value.bankAccountName.trim();
  const momoNumber = value.momoNumber.trim();
  const momoAccountName = value.momoAccountName.trim();
  return {
    bankAccounts:
      bankName && accountNumber && accountName
        ? [{ bankName, accountNumber, accountName }]
        : [],
    mobileMoney:
      momoNumber && momoAccountName
        ? {
            provider: value.momoProvider.trim() || "MTN MoMo",
            number: momoNumber,
            accountName: momoAccountName,
          }
        : null,
  };
}

export function isPaymentFormValid(value: PaymentFormValue): boolean {
  const bankComplete =
    value.bankName.trim().length > 1 &&
    value.bankAccountNumber.trim().length > 3 &&
    value.bankAccountName.trim().length > 1;
  const momoComplete =
    value.momoNumber.trim().length > 5 && value.momoAccountName.trim().length > 1;
  return bankComplete || momoComplete;
}

interface Props {
  value: PaymentFormValue;
  onChange: (value: PaymentFormValue) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function PaymentDetailsFields({ value, onChange, disabled, compact }: Props) {
  const set = (patch: Partial<PaymentFormValue>) => onChange({ ...value, ...patch });
  const inputCls =
    "w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500]/20 bg-white disabled:bg-slate-50";

  return (
    <div className={compact ? "space-y-2.5" : "space-y-3"}>
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
        <div className="flex items-center gap-2 mb-2.5">
          <CreditCard className="w-4 h-4 text-[#FF5500]" />
          <p className="text-sm font-semibold text-slate-900">Bank payout account</p>
        </div>
        <div className="space-y-2.5">
          <input
            list="payment-bank-options"
            value={value.bankName}
            onChange={(e) => set({ bankName: e.target.value })}
            placeholder="Bank name (e.g. Bank of Kigali)"
            className={inputCls}
            disabled={disabled}
          />
          <datalist id="payment-bank-options">
            {BANK_NAME_OPTIONS.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <input
            value={value.bankAccountNumber}
            onChange={(e) => set({ bankAccountNumber: e.target.value })}
            placeholder="Account number"
            inputMode="numeric"
            className={inputCls}
            disabled={disabled}
          />
          <input
            value={value.bankAccountName}
            onChange={(e) => set({ bankAccountName: e.target.value })}
            placeholder="Account holder name"
            className={inputCls}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
        <div className="flex items-center gap-2 mb-2.5">
          <Smartphone className="w-4 h-4 text-[#FF5500]" />
          <p className="text-sm font-semibold text-slate-900">Mobile money (optional)</p>
        </div>
        <div className="space-y-2.5">
          <select
            value={value.momoProvider}
            onChange={(e) => set({ momoProvider: e.target.value })}
            className={inputCls}
            disabled={disabled}
          >
            {MOMO_PROVIDER_OPTIONS.map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>
          <input
            value={value.momoNumber}
            onChange={(e) => set({ momoNumber: e.target.value })}
            placeholder="Mobile money number"
            inputMode="tel"
            className={inputCls}
            disabled={disabled}
          />
          <input
            value={value.momoAccountName}
            onChange={(e) => set({ momoAccountName: e.target.value })}
            placeholder="Registered mobile money name"
            className={inputCls}
            disabled={disabled}
          />
        </div>
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        Add a complete bank account or a mobile money number with its registered name. Buyers pay
        directly into this account, so keep it accurate.
      </p>
    </div>
  );
}
