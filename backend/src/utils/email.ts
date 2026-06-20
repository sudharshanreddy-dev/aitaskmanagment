import { Resend } from "resend";
import { env } from "../config/env";

const resend = new Resend(env.RESEND_API_KEY);

export const sendPasswordResetEmail = async (
  toEmail: string,
  resetToken: string,
  fullName?: string | null
): Promise<void> => {
  const resetLink = `${env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  await resend.emails.send({
    from: env.FROM_EMAIL,
    to: toEmail,
    subject: "Reset your password – AI Task Manager",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Hi ${fullName || "there"},</p>
        <p>We received a request to reset your password. Click the button below to set a new password:</p>
        <a href="${resetLink}" 
           style="display: inline-block; background-color: #3B82F6; color: white; 
                  padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0;">
          Reset Password
        </a>
        <p>This link expires in <strong>1 hour</strong>.</p>
        <p>If you didn't request this, you can safely ignore this email.</p>
        <hr />
        <p style="color: #6B7280; font-size: 12px;">AI Task Manager</p>
      </div>
    `,
  });
};
