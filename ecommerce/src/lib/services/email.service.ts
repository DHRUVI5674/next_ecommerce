export interface EmailSendResult {
  sent: boolean;
  configured: boolean;
  message: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.EMAIL_FROM
  );
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string
): Promise<EmailSendResult> {
  if (!isEmailConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[AVORA Email Service] SMTP is not configured. Reset link generated for ${email}: ${resetUrl}`
      );
    }
    return {
      sent: false,
      configured: false,
      message:
        "Email delivery is not configured (set SMTP_HOST, SMTP_USER, SMTP_PASS, EMAIL_FROM).",
    };
  }

  // Placeholder for real SMTP/provider transport when SMTP env vars are provided.
  return {
    sent: false,
    configured: true,
    message: "SMTP transport is not wired in this build.",
  };
}
