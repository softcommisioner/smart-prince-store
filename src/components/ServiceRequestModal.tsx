import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  CheckCircle2,
  Loader2,
  Phone,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { STORE_INFO } from "../data/catalog";
import { createCctvRequest, createRental } from "../lib/api";

export type ServiceStep = "select" | "rental" | "cctv";

interface ServiceRequestModalProps {
  open: boolean;
  initialStep?: ServiceStep;
  onClose: () => void;
}

const CCTV_REQUEST_TYPES = ["Installation", "Maintenance / Troubleshooting"];

const inputCls =
  "w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white outline-none focus:border-[#FF5500]";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDays(iso: string, days: number): string {
  const start = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + Math.max(0, days - 1) * 86400000);
  return end.toISOString().slice(0, 10);
}

export function ServiceRequestModal({
  open,
  initialStep = "select",
  onClose,
}: ServiceRequestModalProps) {
  const [step, setStep] = useState<ServiceStep>(initialStep);

  const [rentalName, setRentalName] = useState("");
  const [rentalPhone, setRentalPhone] = useState("");
  const [equipment, setEquipment] = useState("");
  const [startDate, setStartDate] = useState(todayIso);
  const [durationDays, setDurationDays] = useState("1");
  const [rentalNotes, setRentalNotes] = useState("");
  const [rentalSubmitting, setRentalSubmitting] = useState(false);
  const [rentalError, setRentalError] = useState<string | null>(null);
  const [rentalSuccess, setRentalSuccess] = useState<string | null>(null);

  const [cctvName, setCctvName] = useState("");
  const [cctvPhone, setCctvPhone] = useState("");
  const [location, setLocation] = useState("");
  const [requestType, setRequestType] = useState(CCTV_REQUEST_TYPES[0]);
  const [productOrderDetails, setProductOrderDetails] = useState("");
  const [description, setDescription] = useState("");
  const [cctvSubmitting, setCctvSubmitting] = useState(false);
  const [cctvError, setCctvError] = useState<string | null>(null);
  const [cctvSuccess, setCctvSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (open) setStep(initialStep);
  }, [open, initialStep]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const duration = useMemo(() => {
    const value = Math.round(Number(durationDays));
    return Number.isFinite(value) ? value : 0;
  }, [durationDays]);

  if (!open) return null;

  const resetRentalSuccess = () => {
    setRentalSuccess(null);
    setEquipment("");
    setRentalNotes("");
    setRentalError(null);
  };

  const resetCctvSuccess = () => {
    setCctvSuccess(null);
    setDescription("");
    setProductOrderDetails("");
    setCctvError(null);
  };

  const submitRental = async (e: FormEvent) => {
    e.preventDefault();
    setRentalError(null);
    setRentalSuccess(null);
    if (rentalName.trim().length < 2) {
      setRentalError("Please enter your full name.");
      return;
    }
    if (rentalPhone.replace(/\D/g, "").length < 9) {
      setRentalError("Please enter a valid phone / WhatsApp number.");
      return;
    }
    if (equipment.trim().length < 2) {
      setRentalError("Please tell us which camera or equipment you need.");
      return;
    }
    if (!startDate) {
      setRentalError("Please choose a rental start date.");
      return;
    }
    if (duration < 1 || duration > 90) {
      setRentalError("Rental duration must be between 1 and 90 days.");
      return;
    }
    setRentalSubmitting(true);
    try {
      const created = await createRental({
        customerName: rentalName.trim(),
        phone: rentalPhone.trim(),
        equipment: equipment.trim(),
        startDate,
        durationDays: duration,
        notes: rentalNotes.trim() || undefined,
      });
      setRentalSuccess(created.id);
      setEquipment("");
      setRentalNotes("");
    } catch (err) {
      setRentalError(
        err instanceof Error ? err.message : "Could not submit your rental request.",
      );
    } finally {
      setRentalSubmitting(false);
    }
  };

  const submitCctv = async (e: FormEvent) => {
    e.preventDefault();
    setCctvError(null);
    setCctvSuccess(null);
    if (cctvName.trim().length < 2 || cctvPhone.replace(/\D/g, "").length < 9) {
      setCctvError("Please enter your name and a valid phone / WhatsApp number.");
      return;
    }
    if (location.trim().length < 2) {
      setCctvError("Please tell us your location in Kigali / Rwanda.");
      return;
    }
    if (description.trim().length < 5) {
      setCctvError("Please describe the installation or the camera issue.");
      return;
    }
    setCctvSubmitting(true);
    try {
      const created = await createCctvRequest({
        customerName: cctvName.trim(),
        phone: cctvPhone.trim(),
        location: location.trim(),
        requestType,
        productOrderDetails: productOrderDetails.trim() || undefined,
        description: description.trim(),
      });
      setCctvSuccess(created.id);
      setDescription("");
      setProductOrderDetails("");
    } catch (err) {
      setCctvError(
        err instanceof Error ? err.message : "Could not submit your service request.",
      );
    } finally {
      setCctvSubmitting(false);
    }
  };

  const title =
    step === "select"
      ? "Our Services"
      : step === "rental"
        ? "Camera & Equipment Rental"
        : "CCTV Installation & Maintenance";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {step !== "select" && (
              <button
                type="button"
                onClick={() => setStep("select")}
                aria-label="Back to services"
                className="p-1.5 -ml-1.5 mt-0.5 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 id="service-modal-title" className="font-display text-lg font-bold text-slate-900">
                {title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {step === "select"
                  ? "Choose a service and send your request straight to our team."
                  : step === "rental"
                    ? "Tell us your dates and gear. We will confirm availability and pricing."
                    : "Our technicians install, maintain, and troubleshoot CCTV across Rwanda."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close services"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {step === "select" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setStep("rental")}
                className="group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#FF5500] hover:shadow-md transition-all cursor-pointer"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-orange-50 text-[#FF5500] group-hover:bg-[#FF5500] group-hover:text-white transition-colors">
                  <Camera className="w-5 h-5" />
                </span>
                <h3 className="font-display text-sm font-bold text-slate-900 mt-3 leading-snug">
                  Camera HD &amp; Related Camera Tools Rent
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Book HD cameras, lenses, and production tools by the day for events, shoots, and
                  projects in Rwanda.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C] mt-3">
                  Book a rental <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStep("cctv")}
                className="group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#FF5500] hover:shadow-md transition-all cursor-pointer"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-900 text-white group-hover:bg-[#FF5500] transition-colors">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <h3 className="font-display text-sm font-bold text-slate-900 mt-3 leading-snug">
                  CCTV Security Camera Installation and Maintenance
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Professional CCTV installation, maintenance, and troubleshooting with a Kigali
                  technician.
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C] mt-3">
                  Request service <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                </span>
              </button>
            </div>
          )}

          {step === "rental" && (
            <div className="space-y-4">
              {rentalSuccess ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>
                      Rental request <strong className="font-mono">{rentalSuccess}</strong> received.
                      Our team will confirm availability and pricing on WhatsApp / phone.
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={resetRentalSuccess}
                      className="flex-1 py-2.5 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Submit another rental
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitRental} className="space-y-3">
                  {rentalError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
                      {rentalError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      value={rentalName}
                      onChange={(e) => setRentalName(e.target.value)}
                      placeholder="Customer name *"
                      className={inputCls}
                      required
                    />
                    <input
                      value={rentalPhone}
                      onChange={(e) => setRentalPhone(e.target.value)}
                      placeholder="Phone / WhatsApp *"
                      className={inputCls}
                      required
                    />
                  </div>
                  <input
                    value={equipment}
                    onChange={(e) => setEquipment(e.target.value)}
                    placeholder="Equipment needed (e.g. 2x Sony A7 III, tripods, lights) *"
                    className={inputCls}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Rental start date *
                      </span>
                      <input
                        type="date"
                        value={startDate}
                        min={todayIso()}
                        onChange={(e) => setStartDate(e.target.value)}
                        className={inputCls}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Duration (days) *
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={durationDays}
                        onChange={(e) => setDurationDays(e.target.value)}
                        className={inputCls}
                        required
                      />
                    </label>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <CalendarDays className="w-3.5 h-3.5 text-[#FF5500]" />
                      Returns
                    </span>
                    <span className="font-mono font-semibold text-slate-900">
                      {duration >= 1 && startDate ? addDays(startDate, duration) : "—"}
                    </span>
                  </div>
                  <textarea
                    value={rentalNotes}
                    onChange={(e) => setRentalNotes(e.target.value)}
                    placeholder="Notes (event, pickup location, accessories, etc.)"
                    rows={3}
                    className={`${inputCls} resize-y`}
                  />
                  <button
                    type="submit"
                    disabled={rentalSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {rentalSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                    {rentalSubmitting ? "Submitting..." : "Submit Rental Request"}
                  </button>
                </form>
              )}
            </div>
          )}

          {step === "cctv" && (
            <div className="space-y-4">
              {cctvSuccess ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>
                      Service request <strong className="font-mono">{cctvSuccess}</strong> received.
                      Our technician will contact you shortly.
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={resetCctvSuccess}
                      className="flex-1 py-2.5 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Submit another request
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitCctv} className="space-y-3">
                  {cctvError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
                      {cctvError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      value={cctvName}
                      onChange={(e) => setCctvName(e.target.value)}
                      placeholder="Customer name *"
                      className={inputCls}
                      required
                    />
                    <input
                      value={cctvPhone}
                      onChange={(e) => setCctvPhone(e.target.value)}
                      placeholder="Phone / WhatsApp *"
                      className={inputCls}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Location in Kigali / Rwanda *"
                      className={inputCls}
                      required
                    />
                    <select
                      value={requestType}
                      onChange={(e) => setRequestType(e.target.value)}
                      className={inputCls}
                    >
                      {CCTV_REQUEST_TYPES.map((type) => (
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
                    className={inputCls}
                  />
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the installation or maintenance issue *"
                    rows={3}
                    className={`${inputCls} resize-y`}
                    required
                  />
                  <button
                    type="submit"
                    disabled={cctvSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF5500] hover:bg-[#E04800] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {cctvSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Wrench className="w-4 h-4" />
                    )}
                    {cctvSubmitting ? "Submitting..." : "Submit Service Request"}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {STORE_INFO.phone}
            </span>
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-700 hover:underline"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
