import { useState } from "react";
import { sendOtp, verifyOtp } from "@/lib/auth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpId, setOtpId] = useState<number | null>(null); // ✅ FIXED
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // ===================== SEND OTP =====================
  const handleSendOtp = async () => {
    if (phone.length < 10) {
      setError("Enter a valid phone number");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await sendOtp(phone);

      if (res.success && res.otpId) {
        setOtpId(res.otpId); // ✅ store number
        setStep("otp");
      } else {
        setError(res.message || "Failed to send OTP");
      }
    } catch {
      setError("Failed to send OTP");
    }

    setLoading(false);
  };

  // ===================== VERIFY OTP =====================
  const handleVerify = async () => {
    if (otp.length < 4) {
      setError("Enter the OTP");
      return;
    }

    if (!otpId) {
      setError("OTP session expired. Please resend OTP.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await verifyOtp(otpId, otp); // ✅ correct

      if (res.success) {
        // ✅ NO localStorage / token handling
        navigate("/", { replace: true });
      } else {
        setError(res.message || "Invalid OTP");
      }
    } catch {
      setError("Verification failed");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-wa-panel-bg">
      <div className="h-56 bg-primary w-full" />

      <div className="flex-1 flex items-start justify-center -mt-40 px-4 pb-8">
        <div className="bg-card rounded-sm shadow-lg w-full max-w-md p-8 animate-fade-in">

          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-primary-foreground">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.613.613l4.458-1.495A11.952 11.952 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.352 0-4.55-.752-6.338-2.034l-.442-.332-3.085 1.034 1.034-3.085-.332-.442A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
              </svg>
            </div>
            <h1 className="text-xl font-semibold text-foreground">WhatsApp Web</h1>
          </div>

          {step === "phone" ? (
            <>
              <p className="text-sm text-muted-foreground mb-6">
                Enter your phone number to get started.
              </p>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full border-b-2 border-primary/40 focus:border-primary py-2.5 text-lg bg-transparent"
              />

              {error && <p className="text-destructive text-xs mt-2">{error}</p>}

              <button onClick={handleSendOtp} disabled={loading} className="mt-8 w-full bg-primary py-3 rounded-lg">
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </>
          ) : (
            <>
              <p className="text-sm mb-2">
                Code sent to <b>{phone}</b>
              </p>

              <button onClick={() => { setStep("phone"); setOtp(""); }} className="text-xs text-primary mb-4">
                Change number
              </button>

              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter OTP"
                className="w-full border-b-2 py-2.5 text-2xl text-center"
              />

              {error && <p className="text-destructive text-xs mt-2">{error}</p>}

              <button onClick={handleVerify} disabled={loading} className="mt-8 w-full bg-primary py-3 rounded-lg">
                {loading ? "Verifying..." : "Verify & Login"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}