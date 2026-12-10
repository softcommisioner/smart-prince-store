import { Package, Camera, LogOut, Store, Plus, Loader2, CreditCard, Save, UserCircle, KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import {
  createMyProduct,
  fetchMyProducts,
  fetchMyOrders,
  fetchMyRentals,
  updateMyPaymentDetails,
  updateMyProfile,
  changeMyPassword,
} from "../lib/api";
import type { AuthUser, Order, Product, RentalRequest } from "../types/store";
import { formatFrw } from "../data/catalog";
import { ProductVisual } from "./ProductVisual";
import {
  PaymentDetailsFields,
  isPaymentFormValid,
  paymentDetailsToForm,
  paymentFormToDetails,
  type PaymentFormValue,
} from "./PaymentDetailsFields";

interface Props {
  user: AuthUser;
  onLogout: () => void;
  onBack: () => void;
  onProductCreated: (p: Product) => void;
  onUserUpdated: (u: AuthUser) => void;
}

export function AccountView({ user, onLogout, onBack, onProductCreated, onUserUpdated }: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [rentals, setRentals] = useState<RentalRequest[]>([]);
  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"orders" | "rentals" | "listings" | "payout" | "profile">("orders");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [paymentForm, setPaymentForm] = useState<PaymentFormValue>(() =>
    paymentDetailsToForm(user.paymentDetails),
  );
  const [paymentSaving, setPaymentSaving] = useState(false);
  const [paymentMsg, setPaymentMsg] = useState<string | null>(null);
  const [paymentErr, setPaymentErr] = useState<string | null>(null);
  const [profileName, setProfileName] = useState(user.name || "");
  const [profileEmail, setProfileEmail] = useState(user.email || "");
  const [profilePhone, setProfilePhone] = useState(user.phone || "");
  const [profileLocation, setProfileLocation] = useState(user.location || "");
  const [profileShopName, setProfileShopName] = useState(user.shopName || "");
  const [profileBusinessType, setProfileBusinessType] = useState(user.businessType || "");
  const [profilePaymentForm, setProfilePaymentForm] = useState<PaymentFormValue>(() => paymentDetailsToForm(user.paymentDetails));
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);
  // quick listing form
  const [name, setName] = useState(""); const [brand, setBrand] = useState(""); const [category, setCategory] = useState("Cameras");
  const [price, setPrice] = useState(""); const [stock, setStock] = useState("1"); const [desc, setDesc] = useState("");
  const [offerType, setOfferType] = useState<"buy"|"rent"|"both">("buy"); const [rentPerDay, setRentPerDay] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [o, r] = await Promise.all([fetchMyOrders().catch(()=>[]), fetchMyRentals().catch(()=>[])]);
        if (cancelled) return;
        setOrders(o as Order[]);
        setRentals(r as RentalRequest[]);
        if (user.role === "seller" || user.role === "super_admin") {
          const p = await fetchMyProducts().catch(()=>[]);
          if (!cancelled) setMyProducts(p as Product[]);
        }
      } finally { if (!cancelled) setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [user]);

  useEffect(() => {
    setPaymentForm(paymentDetailsToForm(user.paymentDetails));
    setProfileName(user.name || "");
    setProfileEmail(user.email || "");
    setProfilePhone(user.phone || "");
    setProfileLocation(user.location || "");
    setProfileShopName(user.shopName || "");
    setProfileBusinessType(user.businessType || "");
    setProfilePaymentForm(paymentDetailsToForm(user.paymentDetails));
  }, [user]);

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentErr(null);
    setPaymentMsg(null);
    if (!isPaymentFormValid(paymentForm)) {
      setPaymentErr("Add a complete bank account or a mobile money number with the registered name.");
      return;
    }
    setPaymentSaving(true);
    try {
      const updated = await updateMyPaymentDetails(paymentFormToDetails(paymentForm));
      onUserUpdated(updated);
      setPaymentMsg("Payout details saved. Buyers now see these details at checkout.");
    } catch (e: any) {
      setPaymentErr(e?.message || "Could not save payout details.");
    } finally {
      setPaymentSaving(false);
    }
  };

  const submitProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr(null);
    setProfileMsg(null);
    if (user.role === "seller" && !isPaymentFormValid(profilePaymentForm)) {
      setProfileErr("Add a complete bank account or a mobile money number with the registered name.");
      return;
    }
    setProfileSaving(true);
    try {
      const updated = await updateMyProfile({
        name: profileName,
        email: profileEmail,
        phone: profilePhone,
        location: profileLocation,
        shopName: profileShopName,
        businessType: profileBusinessType,
        ...(user.role === "seller" ? { paymentDetails: paymentFormToDetails(profilePaymentForm) } : {}),
      });
      onUserUpdated(updated);
      setProfileMsg("Profile updated successfully.");
    } catch (e: any) {
      setProfileErr(e?.message || "Could not update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordErr(null);
    setPasswordMsg(null);
    if (newPassword.length < 4) {
      setPasswordErr("New password must be at least 4 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordErr("New password and confirmation do not match.");
      return;
    }
    setPasswordSaving(true);
    try {
      await changeMyPassword({ currentPassword, newPassword, confirmNewPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordMsg("Password changed successfully.");
    } catch (e: any) {
      setPasswordErr(e?.message || "Could not change password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const submitListing = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null); setMsg(null); setSaving(true);
    try {
      const created = await createMyProduct({ name, brand, category, priceFrw: Number(price), stock: Number(stock), description: desc, visualPreset: "sony-camera", offerType, rentalAvailable: offerType!=="buy", rentalPricePerDayFrw: Number(rentPerDay||0) } as any);
      setMyProducts((prev)=>[created, ...prev]);
      onProductCreated(created);
      setMsg("Listing saved.");
      setName(""); setBrand(""); setPrice(""); setStock("1"); setDesc(""); setRentPerDay(""); setOfferType("buy");
    } catch (e:any) { setErr(e.message || 'Failed.'); } finally { setSaving(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FF5500] mb-2">My Account</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Welcome, {user.name}</h1>
          <p className="text-sm text-slate-500 mt-1">{user.email}{user.phone ? ` · ${user.phone}` : ""}</p>
          <p className="text-xs mt-2 inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {user.role === "seller" ? <><Store className="w-3.5 h-3.5 text-[#FF5500]" /> Seller / Vendor {user.shopName ? `· ${user.shopName}` : ""} {user.sellerStatus ? `(${user.sellerStatus})` : ""}</> : <><Package className="w-3.5 h-3.5 text-[#FF5500]" /> Buyer / Renter</>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">Back to Store</button>
          <button onClick={onLogout} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"><LogOut className="w-4 h-4" />Sign Out</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setTab("orders")} className={`px-4 py-2 text-sm font-medium rounded-lg cursor-pointer ${tab==='orders'?'bg-slate-900 text-white':'bg-white border border-slate-200 text-slate-700'}`}>My Orders</button>
        <button onClick={() => setTab("rentals")} className={`px-4 py-2 text-sm font-medium rounded-lg cursor-pointer ${tab==='rentals'?'bg-slate-900 text-white':'bg-white border border-slate-200 text-slate-700'}`}>My Rentals</button>
        {(user.role==='seller' || user.role==='super_admin') && <button onClick={() => setTab("listings")} className={`px-4 py-2 text-sm font-medium rounded-lg cursor-pointer ${tab==='listings'?'bg-slate-900 text-white':'bg-white border border-slate-200 text-slate-700'}`}>My Listings</button>}
        {user.role==='seller' && <button onClick={() => setTab("payout")} className={`px-4 py-2 text-sm font-medium rounded-lg cursor-pointer inline-flex items-center gap-1.5 ${tab==='payout'?'bg-slate-900 text-white':'bg-white border border-slate-200 text-slate-700'}`}><CreditCard className="w-4 h-4" />Payout Details</button>}
        <button onClick={() => setTab("profile")} className={`px-4 py-2 text-sm font-medium rounded-lg cursor-pointer inline-flex items-center gap-1.5 ${tab==='profile'?'bg-slate-900 text-white':'bg-white border border-slate-200 text-slate-700'}`}><UserCircle className="w-4 h-4" />My Profile</button>
      </div>

      {loading ? <div className="flex items-center gap-2 text-slate-500 text-sm"><Loader2 className="w-4 h-4 animate-spin" />Loading...</div> : (
        <>
          {tab === "orders" && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 font-semibold text-slate-900">Order History</div>
              {orders.length===0 ? <p className="p-6 text-sm text-slate-500">No orders found for this account yet.</p> : (
                <div className="divide-y divide-slate-100">{orders.map(o => (
                  <div key={o.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                    <div><p className="font-mono text-xs font-semibold text-slate-900">{o.id}</p><p className="text-xs text-slate-500 mt-1">{new Date(o.createdAt).toLocaleString("en-RW")} · {o.items?.length||0} item(s)</p></div>
                    <div className="text-right"><p className="font-mono text-sm font-semibold text-slate-900">{formatFrw(o.totalFrw)}</p><p className="text-xs text-slate-500 mt-1">{o.status}</p></div>
                  </div>
                ))}</div>
              )}
            </div>
          )}

          {tab === "rentals" && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 font-semibold text-slate-900 flex items-center gap-2"><Camera className="w-4 h-4 text-[#FF5500]" />Rental Requests</div>
              {rentals.length===0 ? <p className="p-6 text-sm text-slate-500">No rental requests found for this account yet.</p> : (
                <div className="divide-y divide-slate-100">{rentals.map(r => (
                  <div key={r.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                    <div><p className="font-mono text-xs font-semibold text-slate-900">{r.id}</p><p className="text-sm text-slate-800 mt-1">{r.productName}</p><p className="text-xs text-slate-500 mt-1">{r.startDate} → {r.endDate} ({r.durationDays} day(s))</p></div>
                    <div className="text-right"><p className="font-mono text-sm font-semibold text-slate-900">{formatFrw(r.totalFrw)}</p><p className="text-xs text-slate-500 mt-1">{r.status}</p></div>
                  </div>
                ))}</div>
              )}
            </div>
          )}

          {tab === "listings" && (user.role==='seller' || user.role==='super_admin') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={submitListing} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit">
                <h2 className="font-semibold text-slate-900 flex items-center gap-2"><Plus className="w-4 h-4 text-[#FF5500]" />Add Listing</h2>
                <input value={name} onChange={e=>setName(e.target.value)} placeholder="Product name *" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required />
                <div className="grid grid-cols-2 gap-3">
                  <input value={brand} onChange={e=>setBrand(e.target.value)} placeholder="Brand *" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required />
                  <select value={category} onChange={e=>setCategory(e.target.value)} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"><option>Cameras</option><option>Camera Parts</option><option>Security Cameras</option><option>Photography Accessories</option><option>Phones & Tablets</option><option>Laptops & Computers</option><option>Electronics</option><option>Accessories</option></select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input value={price} onChange={e=>setPrice(e.target.value)} type="number" min={0} placeholder="Price (FRW) *" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required />
                  <input value={stock} onChange={e=>setStock(e.target.value)} type="number" min={0} placeholder="Stock" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select value={offerType} onChange={e=>setOfferType(e.target.value as any)} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"><option value="buy">Buy only</option><option value="rent">Rent only</option><option value="both">Rent + Buy</option></select>
                  <input value={rentPerDay} onChange={e=>setRentPerDay(e.target.value)} type="number" min={0} placeholder="Rent/day (FRW)" className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" />
                </div>
                <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Description" rows={3} className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" />
                {err && <p className="text-xs text-rose-600">{err}</p>}
                {msg && <p className="text-xs text-emerald-700">{msg}</p>}
                <button disabled={saving} className="w-full px-4 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg disabled:opacity-60 cursor-pointer">{saving? 'Saving...' : 'Publish Listing'}</button>
                <p className="text-[11px] text-slate-500">Listings are saved under your vendor account in PRINCE ONLINE STORE.</p>
              </form>
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 font-semibold text-slate-900">Your Listings ({myProducts.length})</div>
                {myProducts.length===0 ? <p className="p-6 text-sm text-slate-500">No listings yet. Add your first product.</p> : (
                  <div className="divide-y divide-slate-100">{myProducts.map(p => (
                    <div key={p.id} className="p-4 flex items-center gap-4">
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0"><ProductVisual imageUrl={p.imageUrl} preset={p.visualPreset} alt={p.name} /></div>
                      <div className="min-w-0 flex-1"><p className="text-sm font-medium text-slate-900 truncate">{p.name}</p><p className="text-xs text-slate-500">{p.category} · {p.stock} in stock</p></div>
                      <div className="text-right"><p className="font-mono text-sm font-semibold text-slate-900">{formatFrw(p.priceFrw)}</p>{p.rentalAvailable && p.rentalPricePerDayFrw ? <p className="text-[11px] text-[#FF5500]">{formatFrw(p.rentalPricePerDayFrw)}/day</p>:null}</div>
                    </div>
                  ))}</div>
                )}
              </div>
            </div>
          )}

          {tab === "payout" && user.role === "seller" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={submitPayment}
                className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4 h-fit"
              >
                <div>
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#FF5500]" />
                    Payout Details
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Buyers see these details at checkout when they order your products.
                  </p>
                </div>
                <PaymentDetailsFields
                  value={paymentForm}
                  onChange={setPaymentForm}
                  disabled={paymentSaving}
                />
                {paymentErr && (
                  <p className="text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
                    {paymentErr}
                  </p>
                )}
                {paymentMsg && (
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
                    {paymentMsg}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={paymentSaving}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {paymentSaving ? "Saving..." : "Save Payout Details"}
                </button>
              </form>
              <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 h-fit space-y-3">
                <h3 className="text-sm font-bold text-slate-900">How seller payouts work</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  When a buyer checks out, items from your listings are grouped separately and your
                  bank account or mobile money details are shown only for your products.
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Payments for the main PRINCE ONLINE STORE catalog go to the store's official
                  accounts, not to yours.
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Keep the account holder name exactly as it appears on the bank or mobile money
                  registration to avoid failed transfers.
                </p>
              </div>
            </div>
          )}

          {tab === "profile" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={submitProfile} className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4 h-fit">
                <div>
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2"><UserCircle className="w-4 h-4 text-[#FF5500]" />My Profile</h2>
                  <p className="text-xs text-slate-500 mt-1">Update your account contact details.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block"><span className="text-xs font-medium text-slate-600">Full name</span><input value={profileName} onChange={(e)=>setProfileName(e.target.value)} className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required /></label>
                  <label className="block"><span className="text-xs font-medium text-slate-600">Email</span><input value={profileEmail} onChange={(e)=>setProfileEmail(e.target.value)} type="email" className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required /></label>
                  <label className="block"><span className="text-xs font-medium text-slate-600">Phone / WhatsApp</span><input value={profilePhone} onChange={(e)=>setProfilePhone(e.target.value)} className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required /></label>
                  <label className="block"><span className="text-xs font-medium text-slate-600">Address / Location</span><input value={profileLocation} onChange={(e)=>setProfileLocation(e.target.value)} className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" placeholder="Kigali, Rwanda" /></label>
                </div>
                {user.role === "seller" && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block"><span className="text-xs font-medium text-slate-600">Shop name</span><input value={profileShopName} onChange={(e)=>setProfileShopName(e.target.value)} className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" /></label>
                      <label className="block"><span className="text-xs font-medium text-slate-600">Business type</span><input value={profileBusinessType} onChange={(e)=>setProfileBusinessType(e.target.value)} className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" /></label>
                    </div>
                    <div className="border-t border-slate-200 pt-4">
                      <p className="text-sm font-semibold text-slate-900 mb-2">Payout details</p>
                      <PaymentDetailsFields value={profilePaymentForm} onChange={setProfilePaymentForm} disabled={profileSaving} />
                    </div>
                  </>
                )}
                {profileErr && <p className="text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{profileErr}</p>}
                {profileMsg && <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{profileMsg}</p>}
                <button type="submit" disabled={profileSaving} className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg disabled:opacity-60 cursor-pointer"><Save className="w-4 h-4" />{profileSaving ? "Saving..." : "Save Profile"}</button>
              </form>

              <form onSubmit={submitPassword} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4 h-fit">
                <div>
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2"><KeyRound className="w-4 h-4 text-[#FF5500]" />Change Password</h2>
                  <p className="text-xs text-slate-500 mt-1">Verify your current password before setting a new one.</p>
                </div>
                <label className="block"><span className="text-xs font-medium text-slate-600">Current password</span><input value={currentPassword} onChange={(e)=>setCurrentPassword(e.target.value)} type="password" className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required /></label>
                <label className="block"><span className="text-xs font-medium text-slate-600">New password</span><input value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} type="password" className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required /></label>
                <label className="block"><span className="text-xs font-medium text-slate-600">Confirm new password</span><input value={confirmNewPassword} onChange={(e)=>setConfirmNewPassword(e.target.value)} type="password" className="mt-1 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg" required /></label>
                {passwordErr && <p className="text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{passwordErr}</p>}
                {passwordMsg && <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">{passwordMsg}</p>}
                <button type="submit" disabled={passwordSaving} className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg disabled:opacity-60 cursor-pointer"><KeyRound className="w-4 h-4" />{passwordSaving ? "Updating..." : "Change Password"}</button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
}
