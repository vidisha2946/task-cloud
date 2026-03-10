// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendLoginNotificationEmail(
  to: string,
  userName: string
) {
  const loginTime = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "full",
    timeStyle: "long",
  });

  const mailOptions = {
    from: `"TaskCloud" <${process.env.GMAIL_USER}>`,
    to,
    subject: "Yay! You're In! - TaskCloud Login",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px;">
        <div style="background: white; padding: 30px; border-radius: 12px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">🎉</div>
          <h2 style="color: #4F46E5; margin: 0;">Login Successful!</h2>
          <p style="font-size: 18px; color: #374151;">Hey <strong>${userName}</strong>! 👋</p>
          <p style="color: #6b7280; font-size: 16px;">You just logged into TaskCloud and we're super happy to see you! Time to crush those tasks! 💪</p>

          <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); padding: 20px; border-radius: 12px; margin: 25px 0; border-left: 4px solid #4F46E5;">
            <p style="margin: 0; color: #1e40af; font-size: 14px;">🕐 <strong>Logged in at:</strong> ${loginTime}</p>
            <p style="margin: 10px 0 0; color: #1e40af; font-size: 14px;">🔐 <strong>Via:</strong> Google Sign-In</p>
          </div>

          <p style="color: #10b981; font-size: 15px; margin: 20px 0;">✨ Have an amazing and productive day! ✨</p>

          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 25px 0;">
          <p style="color: #9ca3af; font-size: 12px;">Wasn't you? No worries, just change your Google password to stay safe! 🛡️</p>
          <p style="color: #9ca3af; font-size: 11px;">With love from TaskCloud 💜</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Login notification email sent to:", to);
    return true;
  } catch (error) {
    console.error("Failed to send login notification email:", error);
    return false;
  }
}
