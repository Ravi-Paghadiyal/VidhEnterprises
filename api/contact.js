const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderValue(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim();
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use POST.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: 'Missing request payload.' });
  }

  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const location = String(body.location ?? '').trim();
  const quantity = String(body.quantity ?? '').trim() || 'To be discussed';
  const dispatchMode = String(body.dispatchMode ?? '').trim();
  const message = String(body.message ?? '').trim() || 'Please share wholesale rates, GST billing & Pan-India dispatch details.';
  const selectedProducts = Array.isArray(body.selectedProducts)
    ? body.selectedProducts.map((item) => String(item).trim()).filter(Boolean)
    : [];

  if (!name || !email || !phone || !location) {
    return res.status(400).json({
      ok: false,
      error: 'Customer Name, Email, Mobile/WhatsApp Number, and City & State are required.',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
  }

  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailPass) {
    return res.status(503).json({
      ok: false,
      code: 'SMTP_NOT_CONFIGURED',
      error: 'Gmail SMTP credentials (GMAIL_USER / GMAIL_APP_PASSWORD) are not configured on the server.',
    });
  }

  const receiverEmail = process.env.GMAIL_RECEIVER || gmailUser;

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
  });

  const productsText = selectedProducts.length > 0
    ? selectedProducts.map((p, i) => `  ${i + 1}. ${p}`).join('\n')
    : '  General Wholesale / Retail Inquiry';

  const productsHtml = selectedProducts.length > 0
    ? `<ul style="margin:8px 0 0;padding-left:18px;color:#0f172a;">${selectedProducts
        .map((p) => `<li style="margin-bottom:4px;">${escapeHtml(p)}</li>`)
        .join('')}</ul>`
    : '<p style="margin:6px 0 0;color:#475569;">General Wholesale / Retail Inquiry</p>';

  const ownerPlainText = [
    'New B2B Bulk Inquiry — Vidh Enterprises Website',
    '================================================',
    `Customer Name: ${name}`,
    `Customer Email: ${email}`,
    `Mobile / WhatsApp: ${phone}`,
    `City & State: ${location}`,
    `Estimated Quantity: ${quantity}`,
    dispatchMode ? `Preferred Dispatch Mode: ${dispatchMode}` : null,
    '',
    'Selected Products:',
    productsText,
    '',
    'Message / Requirements:',
    message,
  ].filter(line => line !== null).join('\n');

  const ownerHtml = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
      <div style="background:#0f172a;color:#ffffff;padding:20px 24px;">
        <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#f59e0b;font-weight:700;">New Website Inquiry</div>
        <h2 style="margin:6px 0 0;font-size:20px;">Vidh Enterprises — Bulk Quote Request</h2>
      </div>
      <div style="padding:24px;color:#0f172a;font-size:14px;line-height:1.6;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
          <tr><td style="padding:8px 0;color:#64748b;width:160px;border-bottom:1px solid #f1f5f9;">Customer Name</td><td style="padding:8px 0;font-weight:600;border-bottom:1px solid #f1f5f9;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;border-bottom:1px solid #f1f5f9;">Email</td><td style="padding:8px 0;font-weight:600;border-bottom:1px solid #f1f5f9;"><a href="mailto:${escapeHtml(email)}" style="color:#0284c7;">${escapeHtml(email)}</a></td></tr>
          <tr><td style="padding:8px 0;color:#64748b;border-bottom:1px solid #f1f5f9;">Mobile / WhatsApp</td><td style="padding:8px 0;font-weight:600;border-bottom:1px solid #f1f5f9;">${escapeHtml(phone)}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;border-bottom:1px solid #f1f5f9;">City &amp; State</td><td style="padding:8px 0;font-weight:600;border-bottom:1px solid #f1f5f9;">${escapeHtml(location)}</td></tr>
          <tr><td style="padding:8px 0;color:#64748b;border-bottom:1px solid #f1f5f9;">Estimated Quantity</td><td style="padding:8px 0;font-weight:600;border-bottom:1px solid #f1f5f9;">${escapeHtml(quantity)}</td></tr>
          ${dispatchMode ? `<tr><td style="padding:8px 0;color:#64748b;border-bottom:1px solid #f1f5f9;">Preferred Dispatch</td><td style="padding:8px 0;font-weight:600;border-bottom:1px solid #f1f5f9;">${escapeHtml(dispatchMode)}</td></tr>` : ''}
        </table>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin-bottom:16px;">
          <div style="font-size:12px;text-transform:uppercase;color:#475569;font-weight:700;">Selected Products</div>
          ${productsHtml}
        </div>
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:14px;">
          <div style="font-size:12px;text-transform:uppercase;color:#92400e;font-weight:700;">Customer Message</div>
          <p style="margin:6px 0 0;white-space:pre-line;color:#0f172a;">${escapeHtml(message)}</p>
        </div>
      </div>
    </div>
  `;

  const customerPlainText = [
    `Dear ${name},`,
    '',
    'Thank you for contacting Vidh Enterprises (Ahmedabad, Gujarat).',
    'We have received your bulk/wholesale inquiry and our sales desk (Krishna Sharma) will get back to you shortly with pricing, packing options, and Pan-India dispatch details.',
    '',
    'Summary of Your Inquiry:',
    `• City & State: ${location}`,
    `• Estimated Quantity: ${quantity}`,
    dispatchMode ? `• Preferred Dispatch Mode: ${dispatchMode}` : null,
    '• Selected Products:',
    productsText,
    '',
    'For urgent requirements, call or WhatsApp us directly:',
    '• Phone: +91 80478 22032 (Ext. 4276)',
    '• Hours: Mon–Sat, 10:00 AM – 6:00 PM (Sunday Closed)',
    '• GSTIN: 24GPGPP9725E1ZL | HSN: 5202, 63109020',
    '• Address: A/50/1, First Floor, Ratan Park, Ram Nagar Road, Nikol Gam Road, Ahmedabad, Gujarat, India',
    '',
    'Warm regards,',
    'Vidh Enterprises',
  ].filter(line => line !== null).join('\n');

  const customerHtml = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
      <div style="background:#0f172a;color:#ffffff;padding:22px 24px;">
        <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#10b981;font-weight:700;">Inquiry Confirmed</div>
        <h2 style="margin:6px 0 0;font-size:20px;">Thank You for Contacting Vidh Enterprises</h2>
      </div>
      <div style="padding:24px;color:#0f172a;font-size:14px;line-height:1.6;">
        <p style="margin-top:0;">Dear <strong>${escapeHtml(name)}</strong>,</p>
        <p>We have received your inquiry from <strong>${escapeHtml(location)}</strong>. Our sales contact <strong>Krishna Sharma</strong> will review your quantity and share wholesale pricing, GST invoice details, and Pan-India transport timelines shortly.</p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin:18px 0;">
          <div style="font-size:12px;text-transform:uppercase;color:#475569;font-weight:700;">Your Requested Items (Qty: ${escapeHtml(quantity)})</div>
          ${productsHtml}
        </div>
        <p style="margin-bottom:6px;font-weight:700;color:#0f172a;">Need an immediate quote?</p>
        <p style="margin:0;color:#475569;font-size:13px;">
          Phone / WhatsApp: <strong>+91 80478 22032 (Ext. 4276)</strong><br/>
          Hours: Mon–Sat, 10:00 AM – 6:00 PM (Sunday Closed)<br/>
          GSTIN: <strong>24GPGPP9725E1ZL</strong> &bull; HSN: 5202, 63109020<br/>
          Address: A/50/1, First Floor, Ratan Park, Ram Nagar Road, Nikol Gam Road, Ahmedabad, Gujarat, India
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Vidh Enterprises Website" <${gmailUser}>`,
      to: receiverEmail,
      replyTo: `"${sanitizeHeaderValue(name)}" <${sanitizeHeaderValue(email)}>`,
      subject: sanitizeHeaderValue(`[Bulk Inquiry] ${name} — ${location} | Vidh Enterprises`),
      text: ownerPlainText,
      html: ownerHtml,
    });

    await transporter.sendMail({
      from: `"Vidh Enterprises" <${gmailUser}>`,
      to: sanitizeHeaderValue(email),
      replyTo: gmailUser,
      subject: 'We Received Your Inquiry — Vidh Enterprises (Ahmedabad, Gujarat)',
      text: customerPlainText,
      html: customerHtml,
    });

    return res.status(200).json({
      ok: true,
      message: 'Inquiry sent to Vidh Enterprises and confirmation email delivered to your inbox.',
    });
  } catch (err) {
    console.error('SMTP send error:', err);
    return res.status(500).json({
      ok: false,
      code: 'SMTP_SEND_FAILED',
      error: 'Unable to send email via SMTP right now. Please use the WhatsApp or Gmail fallback.',
    });
  }
};
