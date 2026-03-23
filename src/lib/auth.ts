const BASE_URL = "https://localhost:7108";

// ===================== SEND OTP =====================
export async function sendOtp(
  phoneNumber: string
): Promise<{ success: boolean; otpId?: number; message?: string }> {
  try {
    const response = await fetch(`${BASE_URL}/Auth/SendOtp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(phoneNumber),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, message: data?.message };
    }

    return {
      success: data.success,
      otpId: data.otpId,
      message: data.message,
    };
  } catch (error) {
    console.error("Send OTP Error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

// ===================== VERIFY OTP =====================
export async function verifyOtp(
  otpId: number,
  otp: string
): Promise<{
  success: boolean;
  phoneNumberId?: string;
  message?: string;
}> {
  try {
    const response = await fetch(`${BASE_URL}/Auth/VerifyOtp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // ✅ IMPORTANT
      body: JSON.stringify({
        otpId,
        otp,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, message: data?.message };
    }

    return {
      success: data.success,
      phoneNumberId: data.phoneNumberId,
      message: data.message,
    };
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

// ===================== LOGOUT =====================
export async function logout(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/Auth/Logout`, {
      method: "POST",
      credentials: "include", // ✅ required
    });

    return response.ok;
  } catch (error) {
    console.error("Logout Error:", error);
    return false;
  }
}

// ===================== CHECK AUTH (NEW - IMPORTANT) =====================
export async function checkAuth(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/Auth/Me`, {
      method: "GET",
      credentials: "include",
    });

    return response.ok;
  } catch {
    return false;
  }
}