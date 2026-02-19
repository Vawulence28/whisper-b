export const isEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const isUsername = (username) => /^[a-zA-Z0-9_]{3,20}$/.test(username);
export const isOTP = (otp) => /^\d{4,6}$/.test(otp);
