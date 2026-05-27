import * as OTPAuth from 'otpauth';

/**
 * Validates a Base32 string.
 */
export const isValidBase32 = (secret: string): boolean => {
  const cleanSecret = secret.replace(/\s/g, '').toUpperCase();
  // Base32 regex: A-Z and 2-7, length must be valid padding wise usually, 
  // but for user input we just check chars.
  const regex = /^[A-Z2-7]+$/;
  return cleanSecret.length > 0 && regex.test(cleanSecret);
};

/**
 * Generates a TOTP token and calculation for remaining time.
 */
export const generateToken = (secret: string, period: 30 | 60 = 30): { token: string; remaining: number; period: number } => {
  try {
    const cleanSecret = secret.replace(/\s/g, '').toUpperCase();
    
    // Create a new TOTP object.
    const totp = new OTPAuth.TOTP({
      issuer: 'Authenticator-Wanbot',
      label: 'User',
      algorithm: 'SHA1',
      digits: 6,
      period: period,
      secret: cleanSecret, 
    });

    const token = totp.generate();
    
    // Calculate seconds remaining in the current epoch period
    const epoch = Math.floor(Date.now() / 1000);
    const remaining = period - (epoch % period);

    return { token, remaining, period };
  } catch (error) {
    console.error("OTP Generation Error:", error);
    return { token: 'ERROR', remaining: 0, period: period };
  }
};