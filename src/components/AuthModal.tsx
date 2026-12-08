import { X, User, Store, LogIn, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { loginAccount, registerAccount } from "../lib/api";
import type { AuthUser } from "../types/store";
import {
  EMPTY_PAYMENT_FORM,
  PaymentDetailsFields,
  isPaymentFormValid,
  paymentFormToDetails,
  type PaymentFormValue,
} from "./PaymentDetailsFields";

interface Props {
  open: boolean;
  onClose: () => void;
  onAuth: (user: AuthUser) => void;
}

export function AuthModal({ open, onClose, onAuth }: Props) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<"customer" | "seller">("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [shopName, setShopName] = useState("");
  const [businessType, setBusinessType] = useState("Cameras & Electronics");
  const [location, setLocation] = useState("");
  const [paymentForm, setPaymentForm] = useState<PaymentFormValue>(EMPTY_PAYMENT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === "signup" && role === "seller" && !isPaymentFormValid(paymentForm)) {
      setError("Add a complete bank account or a mobile money number with the registered name so buyers can pay you.");
      return;
    }
    setLoading(true);
    try {
      const user = mode === "signin"
        ? await loginAccount(email.trim(), password)
        : await registerAccount({
            role,
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            shopName: shopName.trim(),
            businessType,
            location: location.trim(),
            ...(role === "seller" ? { paymentDetails: paymentFormToDetails(paymentForm) } : {}),
          });
      onAuth(user);
      onClose();
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500]/20 bg-white";

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-slate-950/60 backdrop-blur-sm p-4 sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-label={mode === "signin" ? "Sign in" : "Create account"}>
      <div className="min-h-full flex items-center justify-center">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3rem)]" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-slate-900">{mode === "signin" ? "Sign In" : "Create Account"}</h2>
              <p className="text-xs text-slate-500 mt-0.5">PRINCE ONLINE STORE account</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer shrink-0">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto flex-1 min-h-0">
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button type="button" onClick={() => { setMode("signin"); setError(null); }} className={`px-3 py-2 text-sm font-semibold rounded-lg border cursor-pointer ${mode === "signin" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}><span className="inline-flex items-center gap-2 justify-center"><LogIn className="w-4 h-4" />Sign In</span></button>
              <button type="button" onClick={() => { setMode("signup"); setError(null); }} className={`px-3 py-2 text-sm font-semibold rounded-lg border cursor-pointer ${mode === "signup" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}><span className="inline-flex items-center gap-2 justify-center"><UserPlus className="w-4 h-4" />Create Account</span></button>
            </div>

            {mode === "signup" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                <button type="button" onClick={() => setRole("customer")} className={`text-left p-3 rounded-xl border cursor-pointer transition ${role === "customer" ? "border-[#FF5500] bg-orange-50 ring-1 ring-[#FF5500]/30" : "border-slate-200 hover:border-slate-300"}`}>
                  <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm"><User className="w-4 h-4 text-[#FF5500] shrink-0" />Buy & Rent Gear</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Shop products and request camera/gear rentals.</p>
                </button>
                <button type="button" onClick={() => setRole("seller")} className={`text-left p-3 rounded-xl border cursor-pointer transition ${role === "seller" ? "border-[#FF5500] bg-orange-50 ring-1 ring-[#FF5500]/30" : "border-slate-200 hover:border-slate-300"}`}>
                  <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm"><Store className="w-4 h-4 text-[#FF5500] shrink-0" />Sell on Store</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">List your products and reach customers in Rwanda.</p>
                </button>
              </div>
            )}

            <form onSubmit={submit} className="space-y-2.5">
              {mode === "signup" && (
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={role === "seller" ? "Contact person name *" : "Full name *"} className={inputCls} required />
              )}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address *" className={inputCls} required />
              {mode === "signup" && (
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone / WhatsApp *" className={inputCls} required />
              )}
              {mode === "signup" && role === "seller" && (
                <>
                  <input value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Shop / business name *" className={inputCls} required />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input value={businessType} onChange={(e) => setBusinessType(e.target.value)} placeholder="Business type (e.g. Cameras)" className={inputCls} />
                    <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Kigali) *" className={inputCls} required />
                  </div>
                  <PaymentDetailsFields value={paymentForm} onChange={setPaymentForm} compact />
                  <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 leading-relaxed">Seller accounts are saved for review/approval. Your payout account is shown to buyers at checkout.</p>
                </>
              )}
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password *" className={inputCls} required minLength={4} />

              {error && <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{error}</p>}

              <div className="flex items-center gap-2 pt-1">
                <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60 cursor-pointer">
                  {loading ? "Please wait..." : mode === "signin" ? "Sign In" : role === "seller" ? "Create Seller Account" : "Create Buyer Account"}
                </button>
              </div>
            </form>

            <p className="mt-3 text-[11px] text-slate-500 text-center">
              {mode === "signin" ? "No account yet? " : "Already have an account? "}
              <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }} className="text-[#FF5500] font-semibold hover:underline cursor-pointer">
                {mode === "signin" ? "Create one" : "Sign in"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
