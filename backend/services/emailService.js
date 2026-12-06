const { BrevoClient } = require("@getbrevo/brevo");

let brevo;

const escapeHtml = (value) => {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
};

const sendReminderEmail = async (email, title, note) => {
  if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
    throw new Error("BREVO_API_KEY and BREVO_SENDER_EMAIL must be configured for reminder emails");
  }

  if (!brevo) {
    brevo = new BrevoClient({ apiKey: process.env.BREVO_API_KEY });
  }

  const safeTitle = escapeHtml(title);
  const safeNote = escapeHtml(note);

  return brevo.transactionalEmails.sendTransacEmail({
    subject: `Job Tracker reminder: ${title}`,
    htmlContent: `<html><body><h2>${safeTitle}</h2><p>${safeNote}</p></body></html>`,
    sender: {
      name: process.env.BREVO_SENDER_NAME || "Job Tracker",
      email: process.env.BREVO_SENDER_EMAIL,
    },
    to: [{ email }],
  });
};

module.exports = { sendReminderEmail };
