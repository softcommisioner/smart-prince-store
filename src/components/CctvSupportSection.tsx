import { FormEvent, useState } from "react";
import { Camera, CheckCircle2, Loader2, Phone, ShieldCheck, Wrench } from "lucide-react";
import { STORE_INFO } from "../data/catalog";
import { createCctvRequest } from "../lib/api";

const REQUEST_TYPES = [
  "CCTV Installation",
  "Camera Troubleshooting / Setup",
  "Maintenance / Other",
];

export function CctvSupportSection() {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [requestType, setRequestType] = useState(REQUEST_TYPES[0]);
  const [productOrderDetails, setProductOrderDetails] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessId(null);
    if (customerName.trim().length < 2 || phone.trim().length < 9 || location.trim().length < 2) {
      setError("Please enter your name, a valid phone/WhatsApp number, and your location.");
      return;
    }
    if (description.trim().length < 5) {
      setError("Please describe the installation request or the camera issue.");
      return;
    }
    setIsSubmitting(true);
    try {
      const created = await createCctvRequest({
        customerName: customerName.trim(),
        phone: phone.trim(),
        location: location.trim(),
        requestType,
        productOrderDetails: productOrderDetails.trim() || undefined,
        description: description.trim(),
      });
      setSuccessId(created.id);
      setProductOrderDetails("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="cctv-support" className="bg-slate-950 text-white py-14 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF5500]/15 text-[#FF7A33] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide mb-4">
              <Camera className="w-3.5 h-3.5" />
              CCTV Installation &amp; Camera Support
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              We install CCTV and fix camera issues across Kigali &amp; Rwanda.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Every CCTV camera you buy from PRINCE ONLINE STORE includes installation assistance.
              Already bought a camera, or having setup, connection, recording, or app issues? Submit a
              support request and our technicians will contact you.
            </p>

            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-xl bg-white/5 border border-white/10 p-4">
                <ShieldCheck className="w-5 h-5 text-[#FF6B2B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Professional installation included</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Mounting, cabling, NVR/app setup, and camera configuration.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-white/5 border border-white/10 p-4">
                <Wrench className="w-5 h-5 text-[#FF6B2B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Camera troubleshooting</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Offline cameras, no recording, night vision, network, and mobile app issues.
                  </p>
                </div>
              </div>
            </div>

            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <Phone className="w-4 h-4" />
              WhatsApp {STORE_INFO.phone}
            </a>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white text-slate-900 rounded-2xl p-6 sm:p-7 border border-white/10 shadow-xl"
            >
              <h3 className="font-display text-lg font-bold text-slate-900 mb-1">
                Book CCTV installation / camera support
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Tell us what you need and where you are. We will contact you on phone/WhatsApp.
              </p>

              {successId && (
                <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Request <strong className="font-mono">{successId}</strong> received. Our technician
                    will contact you shortly. You can also message WhatsApp {STORE_INFO.phone}.
                  </span>
                </div>
              )}
              {error && (
                <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name *"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]"
                  required
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp *"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location (Kigali / district) *"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]"
                  required
                />
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]"
                >
                  {REQUEST_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <input
                value={productOrderDetails}
                onChange={(e) => setProductOrderDetails(e.target.value)}
                placeholder="Camera model / order number (optional)"
                className="mt-3 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the installation request or the camera issue *"
                rows={3}
                className="mt-3 w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500] resize-y"
                required
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                {isSubmitting ? "Submitting..." : "Submit CCTV Support Request"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
