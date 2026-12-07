import { X, User, Store, LogIn, UserPlus } from "lucide-react";
import { useState } from "react";
import { loginAccount, registerAccount } from "../lib/api";
import type { AuthUser } from "../types/store";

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user = mode === "signin"
        ? await loginAccount(email.trim(), password)
        : await registerAccount({ role, name: name.trim(), email: email.trim(), phone: phone.trim(), password, shopName: shopName.trim(), businessType, location: location.trim() });
      onAuth(user);
      onClose();
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">{mode === "signin" ? "Sign In" : "Create Account"}</h2>
            <p className="text-xs text-slate-500 mt-0.5">PRINCE ONLINE STORE account</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5">
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button type="button" onClick={() => setMode("signin")} className={`px-3 py-2.5 text-sm font-semibold rounded-lg border cursor-pointer ${mode === "signin" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}><span className="inline-flex items-center gap-2"><LogIn className="w-4 h-4" />Sign In</span></button>
            <button type="button" onClick={() => setMode("signup")} className={`px-3 py-2.5 text-sm font-semibold rounded-lg border cursor-pointer ${mode === "signup" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}><span className="inline-flex items-center gap-2"><UserPlus className="w-4 h-4" />Create Account</span></button>
          </div>

          {mode === "signup" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <button type="button" onClick={() => setRole("customer")} className={`text-left p-4 rounded-xl border cursor-pointer transition ${role === "customer" ? "border-[#FF5500] bg-orange-50 ring-1 ring-[#FF5500]/30" : "border-slate-200 hover:border-slate-300"}`}>
                <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm"><User className="w-4 h-4 text-[#FF5500]" />Buy & Rent Gear</div>
                <p className="text-xs text-slate-500 mt-1">Shop products and request camera/gear rentals.</p>
              </button>
              <button type="button" onClick={() => setRole("seller")} className={`text-left p-4 rounded-xl border cursor-pointer transition ${role === "seller" ? "border-[#FF5500] bg-orange-50 ring-1 ring-[#FF5500]/30" : "border-slate-200 hover:border-slate-300"}`}>
                <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm"><Store className="w-4 h-4 text-[#FF5500]" />Sell on Store</div>
                <p className="text-xs text-slate-500 mt-1">List your products and reach customers in Rwanda.</p>
              </button>
            </div>
          )}

          <form onSubmit={submit} className="space-y-3">
            {mode === "signup" && (
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={role === "seller" ? "Contact person name *" : "Full name *"} className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500]" required />
            )}
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address *" className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500]" required />
            {mode === "signup" && (
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone / WhatsApp *" className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500]" required />
            )}
            {mode === "signup" && role === "seller" && (
              <>
                <input value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Shop / business name *" className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500]" required />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input value={businessType} onChange={(e) => setBusinessType(e.target.value)} placeholder="Business type (e.g. Cameras)" className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500]" />
                  <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Kigali) *" className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500]" required />
                </div>
              </>
            )}
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password *" className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-lg outline-none focus:border-[#FF5500]" required minLength={4} />

            {mode === "signup" && role === "seller" && (
              <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">Seller accounts are saved for review/approval. You can sign in and add listings from your vendor dashboard.</p>
            )}

            {error && <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{error}</p>}

            <button type="submit" disabled={loading} className="w-full px-4 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-60 cursor-pointer">
              {loading ? "Please wait..." : mode === "signin" ? "Sign In" : role === "seller" ? "Create Seller Account" : "Create Buyer Account"}
            </button>
          </form>

          <p className="mt-4 text-[11px] text-slate-500 text-center">
            {mode === "signin" ? "No account yet? " : "Already have an account? "}
            <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }} className="text-[#FF5500] font-semibold hover:underline cursor-pointer">
              {mode === "signin" ? "Create one" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
