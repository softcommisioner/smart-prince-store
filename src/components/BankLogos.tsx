export type BankKey = "bk" | "boa" | "equity" | "momo" | "generic";

export function bankKeyFromName(name: string): BankKey {
  const value = (name || "").toLowerCase();
  if (value.includes("kigali") || /\bbk\b/.test(value)) return "bk";
  if (value.includes("africa") || value.includes("boa")) return "boa";
  if (value.includes("equity")) return "equity";
  if (value.includes("mtn") || value.includes("momo") || value.includes("mobile money")) {
    return "momo";
  }
  return "generic";
}

interface BankLogoProps {
  bank: BankKey;
  className?: string;
}

export function BankLogo({ bank, className = "w-10 h-10" }: BankLogoProps) {
  if (bank === "bk") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={className}
        role="img"
        aria-label="Bank of Kigali logo"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="48" height="48" rx="11" fill="#0A2F6B" />
        <path
          d="M12 31.5V19l12 8.5 12-8.5v12.5"
          fill="none"
          stroke="#F4B400"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="24"
          y="26"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="15"
          fontWeight="800"
          fill="#FFFFFF"
        >
          bk
        </text>
      </svg>
    );
  }

  if (bank === "boa") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={className}
        role="img"
        aria-label="Bank of Africa logo"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="48" height="48" rx="11" fill="#F26522" />
        <circle cx="17" cy="15" r="5" fill="#2E7D32" />
        <circle cx="24" cy="12" r="5.5" fill="#3E9B43" />
        <circle cx="31" cy="15" r="5" fill="#2E7D32" />
        <rect x="22" y="17" width="4" height="7" rx="1.6" fill="#7A4A1E" />
        <text
          x="24"
          y="38"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="13"
          fontWeight="800"
          fill="#FFFFFF"
          letterSpacing="0.5"
        >
          BOA
        </text>
      </svg>
    );
  }

  if (bank === "equity") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={className}
        role="img"
        aria-label="Equity Bank logo"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="48" height="48" rx="11" fill="#7A1F3D" />
        <circle cx="36" cy="12" r="4" fill="#E9B949" />
        <text
          x="23"
          y="31"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="13"
          fontWeight="700"
          fill="#FFFFFF"
        >
          Equity
        </text>
        <rect x="12" y="35" width="24" height="3" rx="1.5" fill="#E9B949" />
      </svg>
    );
  }

  if (bank === "momo") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={className}
        role="img"
        aria-label="MTN Mobile Money logo"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="48" height="48" rx="11" fill="#FFCB05" />
        <ellipse cx="24" cy="15" rx="11" ry="7" fill="#111111" />
        <text
          x="24"
          y="18.5"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="8"
          fontWeight="800"
          fill="#FFCB05"
        >
          MTN
        </text>
        <text
          x="24"
          y="37"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="13"
          fontWeight="800"
          fill="#111111"
        >
          MoMo
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Bank logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="48" height="48" rx="11" fill="#1E293B" />
      <path d="M10 20l14-8 14 8v3H10z" fill="#FFFFFF" />
      <rect x="13" y="25" width="4" height="10" fill="#FFFFFF" />
      <rect x="22" y="25" width="4" height="10" fill="#FFFFFF" />
      <rect x="31" y="25" width="4" height="10" fill="#FFFFFF" />
      <rect x="10" y="37" width="28" height="3" rx="1.5" fill="#FFFFFF" />
    </svg>
  );
}
