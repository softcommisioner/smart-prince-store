import { useEffect, useState } from "react";
import { ProductVisualPreset } from "../types/store";

interface ProductVisualProps {
  imageUrl?: string;
  preset: ProductVisualPreset;
  alt: string;
  className?: string;
}

function SvgStudioRender({ preset }: { preset: ProductVisualPreset }) {
  switch (preset) {
    case "nikon-camera":
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="nkBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#27272A" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <radialGradient id="nkGlass" cx="42%" cy="38%" r="55%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
          <rect width="320" height="240" fill="#F1F5F9" />
          <ellipse cx="160" cy="196" rx="88" ry="12" fill="#CBD5E1" opacity="0.65" />
          <path d="M74 86 L112 86 L124 66 L196 66 L208 86 L246 86 Q256 86 256 96 L256 178 Q256 188 246 188 L74 188 Q64 188 64 178 L64 96 Q64 86 74 86 Z" fill="url(#nkBody)" />
          <rect x="64" y="96" width="22" height="82" rx="4" fill="#18181B" />
          <path d="M68 104 L76 104 L76 168 L68 168" stroke="#FF5500" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <rect x="86" y="76" width="20" height="10" rx="2" fill="#3F3F46" />
          <rect x="216" y="74" width="24" height="12" rx="2" fill="#3F3F46" />
          <circle cx="160" cy="136" r="48" fill="#18181B" stroke="#52525B" strokeWidth="4" />
          <circle cx="160" cy="136" r="40" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <circle cx="160" cy="136" r="30" fill="url(#nkGlass)" />
          <circle cx="150" cy="126" r="8" fill="#FFFFFF" opacity="0.22" />
          <rect x="140" y="71" width="40" height="6" rx="2" fill="#52525B" />
        </svg>
      );
    case "tablet":
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F5F9" />
          <ellipse cx="160" cy="198" rx="95" ry="10" fill="#CBD5E1" opacity="0.6" />
          <rect x="68" y="48" width="176" height="136" rx="12" fill="#0F172A" />
          <rect x="76" y="56" width="160" height="120" rx="6" fill="#1E293B" />
          <path d="M76 144 Q130 92 236 112 L236 176 L76 176 Z" fill="#FF5500" opacity="0.85" />
          <path d="M76 160 Q150 120 236 145 L236 176 L76 176 Z" fill="#0F172A" opacity="0.4" />
          <rect x="256" y="64" width="8" height="114" rx="4" fill="#334155" />
          <polygon points="256,178 264,178 260,189" fill="#0F172A" />
        </svg>
      );
    case "headphones":
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F5F9" />
          <ellipse cx="160" cy="198" rx="76" ry="10" fill="#CBD5E1" opacity="0.6" />
          <path d="M98 134 C98 76 222 76 222 134" fill="none" stroke="#1E293B" strokeWidth="14" strokeLinecap="round" />
          <path d="M112 96 C132 78 188 78 208 96" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          <rect x="82" y="122" width="32" height="58" rx="14" fill="#0F172A" />
          <rect x="104" y="126" width="14" height="50" rx="7" fill="#334155" />
          <rect x="206" y="122" width="32" height="58" rx="14" fill="#0F172A" />
          <rect x="202" y="126" width="14" height="50" rx="7" fill="#334155" />
          <circle cx="96" cy="146" r="4" fill="#FF5500" />
        </svg>
      );
    case "smart-tv":
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F5F9" />
          <ellipse cx="160" cy="196" rx="108" ry="10" fill="#CBD5E1" opacity="0.6" />
          <rect x="46" y="46" width="228" height="132" rx="4" fill="#0F172A" />
          <rect x="52" y="52" width="216" height="120" rx="2" fill="#1E293B" />
          <circle cx="160" cy="112" r="42" fill="#FF5500" opacity="0.88" />
          <circle cx="176" cy="108" r="30" fill="#FDBA74" opacity="0.45" />
          <path d="M126 184 L112 195 M194 184 L208 195 M126 178 L126 184 M194 178 L194 184" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case "gan-charger":
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F5F9" />
          <ellipse cx="160" cy="196" rx="82" ry="10" fill="#CBD5E1" opacity="0.6" />
          <rect x="112" y="70" width="76" height="98" rx="12" fill="#0F172A" />
          <rect x="122" y="80" width="56" height="22" rx="4" fill="#1E293B" />
          <rect x="132" y="114" width="28" height="8" rx="4" fill="#FF5500" />
          <rect x="132" y="130" width="28" height="8" rx="4" fill="#475569" />
          <rect x="132" y="146" width="32" height="10" rx="2" fill="#64748B" />
          <rect x="86" y="92" width="26" height="8" rx="2" fill="#94A3B8" />
          <rect x="86" y="112" width="26" height="8" rx="2" fill="#94A3B8" />
          <path d="M188 118 C236 118 242 178 198 178 L138 178" fill="none" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case "nvme-ssd":
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F5F9" />
          <ellipse cx="160" cy="196" rx="74" ry="10" fill="#CBD5E1" opacity="0.6" />
          <rect x="108" y="52" width="104" height="134" rx="14" fill="#1E293B" />
          <rect x="118" y="62" width="84" height="114" rx="8" fill="#0F172A" />
          <line x1="128" y1="84" x2="192" y2="84" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="128" y1="98" x2="192" y2="98" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="128" y1="112" x2="192" y2="112" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <rect x="134" y="142" width="52" height="10" rx="5" fill="#FF5500" />
          <rect x="150" y="186" width="20" height="8" rx="2" fill="#64748B" />
        </svg>
      );
    case "solar-ptz":
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F5F9" />
          <ellipse cx="160" cy="198" rx="80" ry="10" fill="#CBD5E1" opacity="0.6" />
          <polygon points="84,54 196,42 208,92 96,104" fill="#0F172A" stroke="#334155" strokeWidth="3" />
          <line x1="122" y1="50" x2="134" y2="100" stroke="#334155" strokeWidth="2" />
          <line x1="160" y1="46" x2="172" y2="96" stroke="#334155" strokeWidth="2" />
          <rect x="172" y="110" width="54" height="72" rx="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="199" cy="144" r="18" fill="#0F172A" />
          <circle cx="199" cy="144" r="9" fill="#334155" />
          <circle cx="199" cy="168" r="3" fill="#FF5500" />
          <path d="M148 96 L148 136 L172 136" fill="none" stroke="#475569" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F1F5F9" />
          <rect x="96" y="64" width="128" height="112" rx="14" fill="#0F172A" />
          <circle cx="160" cy="120" r="28" fill="#FF5500" opacity="0.9" />
        </svg>
      );
  }
}

export function ProductVisual({ imageUrl, preset, alt, className = "" }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`w-full h-full bg-slate-100 flex items-center justify-center ${className}`}>
      <SvgStudioRender preset={preset} />
    </div>
  );
}
