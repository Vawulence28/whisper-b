import crypto from "crypto";

// Hash OTP for storage
export const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

// Compare OTP
export const verifyOTP = (otp, hash) => {
  return hashOTP(otp) === hash;
};
