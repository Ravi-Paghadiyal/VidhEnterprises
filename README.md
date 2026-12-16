# Vidh Enterprises — B2B Wholesale & Industrial Supply Website

**Live Website:** [https://vidhenterprises.vercel.app/](https://vidhenterprises.vercel.app/)

A modern, responsive single-page website for **Vidh Enterprises** (Ahmedabad, Gujarat, India) — a GST-verified wholesaler, distributor, and retailer supplying industrial cotton wipers, bulk men's T-shirt lots, and workplace safety PPE across India.

---

## Business Details

- **Company Name:** Vidh Enterprises
- **Live URL:** [https://vidhenterprises.vercel.app/](https://vidhenterprises.vercel.app/)
- **Leadership & Sales Desk:** P Harikishan (CEO) &bull; Krishna Sharma (Primary Contact)
- **GSTIN:** `24GPGPP9725E1ZL`
- **HSN Codes:** `5202`, `63109020`
- **Phone:** `+91 80478 22032` (Ext. `4276`)
- **Business Hours:** Mon–Sat, `10:00 AM – 6:00 PM` (Sunday Closed)
- **Address:** A/50/1, First Floor, Ratan Park, Ram Nagar Road, Nikol Gam Road, Ahmedabad, Gujarat, India

---

## Project Structure

```text
.
├── index.html                  # Complete single-page frontend (Tailwind CDN, AOS, Lucide, EmailJS)
├── package.json                # Node dependencies (nodemailer for optional /api/contact endpoint)
├── api/
│   └── contact.js              # Optional Vercel serverless Nodemailer Gmail SMTP handler
├── assets/
│   ├── logo.png                # Official Vidh Enterprises logo (used in Navbar & Footer)
│   └── images/
│       ├── hero-warehouse.jpg  # Hero warehouse showcase photo
│       ├── wipers.jpg          # Hosiery / Export / Pure Cotton wipers photo
│       ├── fleece-wipers.jpg   # Polar Fleece & Sweatshirt wipers photo
│       ├── mens-tshirt-lot.jpg # Men's T-Shirt bulk lot photo
│       ├── safety-gear.jpg     # Fire Cylinder, High-Vis Jacket & PPE Kits photo
│       └── safety-ppe.jpg      # Safety Gloves, Protective Suits & Safety Shoes photo
├── .gitignore
└── README.md
```

---

## Key Features

- **12-SKU Interactive Catalog + Bulk Price Table:** Switch seamlessly between photo-backed product cards and a structured B2B Bulk Price Table, filter by category (`All Products`, `Wipers & Cotton`, `Safety Gear`), and search live by keyword or rate (`₹35/Kg`, `₹42/Kg`, `₹25/Kg`, `₹29/Kg`, etc.).
- **Interactive Quote Builder:** Click **Add to Inquiry** on any product to sync selected product chips into the Contact form and header counter.
- **Downloadable Catalog (PDF) & Quote Summary (`.txt`):**
  - **Download Catalog (PDF)** triggers a dedicated `@media print` rate sheet (`#print-catalog-sheet`) with company GSTIN/HSN details and all 12 SKUs.
  - **Download Quote (.txt)** exports a formatted text summary of the customer's inquiry, selected products, GSTIN, and contact details.
- **Direct Email + Auto-Reply via EmailJS:** Sends the full inquiry to Vidh Enterprises and triggers an automatic confirmation email back to the customer, with loading spinner, in-page confirmation state, and Gmail Web Compose / `mailto:` fallbacks.
- **Structured WhatsApp Integration:** Floating WhatsApp button, Direct Sales Desk WhatsApp button, and Form **Send via WhatsApp** button share a formatted inquiry message to `https://wa.me/918047822032`.
- **Exact Ahmedabad Office Map:** Responsive Google Map `<iframe>` centered on **Ratan Park, Ram Nagar Road, Nikol Gam Road, Ahmedabad, Gujarat** with a **Get Directions** link.
- **Accessibility & UX:** Custom desktop pointer-fine cursor, AOS scroll animations, animated counters, in-page toast notifications (no `alert()`), and full `prefers-reduced-motion` support.

---

## Pre-Deployment Configuration Checklist

Before deploying live, open `index.html` and review the two config blocks at the top of the main `<script>`:

### 1. Configure `CONTACT_CONFIG`
Verify the client's receiving Gmail and WhatsApp number in `index.html`:

```js
const CONTACT_CONFIG = {
  gmail: 'vidhenterprises21@gmail.com',
  whatsappNumber: '918047822032',
  displayPhone: '+91 80478 22032 (Ext. 4276)',
  rawPhone: '+91 80478 22032'
};
```

### 2. Configure `EMAIL_CONFIG` (EmailJS)
Create a free account at [emailjs.com](https://www.emailjs.com/), connect your Gmail service, and create two email templates:

1. **Owner Inquiry Template (`ownerTemplateId`)** — Send to Vidh Enterprises (`{{to_email}}`), set **Reply-To** to `{{reply_to}}`:
   - Available variables passed by the form:
     - `{{customer_name}}`
     - `{{customer_email}}`
     - `{{customer_phone}}`
     - `{{customer_location}}`
     - `{{estimated_quantity}}`
     - `{{selected_products}}`
     - `{{message}}`
     - `{{company_gstin}}` (`24GPGPP9725E1ZL`)

2. **Customer Auto-Reply Template (`autoReplyTemplateId`)** — Set **To Email** to `{{customer_email}}` (or `{{to_email}}` depending on your template setup; note the form passes `customer_email` and `to_name`):
   - Acknowledges receipt of the customer's inquiry with `{{customer_name}}`, `{{selected_products}}`, `{{estimated_quantity}}`, and `{{company_phone}}`.

> **Tip:** Make sure your Auto-Reply template's **To Email** field in the EmailJS dashboard uses `{{customer_email}}` so the confirmation goes to the customer (while the Owner template's **To Email** goes to your Vidh Enterprises Gmail address).

Then paste your credentials into `EMAIL_CONFIG` in `index.html`:

```js
const EMAIL_CONFIG = {
  publicKey: 'YOUR_EMAILJS_PUBLIC_KEY',
  serviceId: 'YOUR_EMAILJS_SERVICE_ID',
  ownerTemplateId: 'YOUR_OWNER_TEMPLATE_ID',
  autoReplyTemplateId: 'YOUR_AUTOREPLY_TEMPLATE_ID'
};
```

*(Until these 4 values are replaced, the form cleanly directs visitors to the pre-filled **Gmail Web Compose**, **Mail App**, and **WhatsApp** fallback buttons.)*

---

## Running Locally

Because `index.html` uses relative paths (`./assets/...`), serve the folder with any static server (such as VS Code **Live Server** or Node `serve`):

```bash
npx serve .
```

Then open the printed `http://localhost:...` URL in your browser.

---

## Deployment Instructions

### Option 1: Deploy to Vercel (Recommended)

**Via Vercel CLI:**
```bash
npm i -g vercel
vercel
vercel --prod
```

**Via GitHub + Vercel Dashboard:**
1. Push this project folder to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the default framework preset (**Other** / static root) with no build command required.
4. Click **Deploy**.

> **Optional Nodemailer Endpoint (`api/contact.js`):**  
> The frontend currently uses **EmailJS** directly from the browser so it works identically on Live Server, GitHub Pages, Netlify, and Vercel. An optional Vercel serverless SMTP handler is also included at `api/contact.js` if you ever prefer server-side Gmail SMTP (set `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and optional `GMAIL_RECEIVER` in Vercel Environment Variables).

### Option 2: Deploy to Netlify or GitHub Pages
- **Netlify:** Drag and drop the project folder onto [app.netlify.com/drop](https://app.netlify.com/drop) or connect your Git repository.
- **GitHub Pages:** Push to a repository and enable **Settings → Pages → Deploy from branch (`main` / root)**.

---

## Updating Products or Images

- **Products & Pricing:** Edit the `PRODUCTS` array inside `index.html` to update per-Kg pricing, packing notes, or add new SKUs.
- **Images:** Replace any file inside `assets/images/` using the same filename, or update the `image` property of any product in `PRODUCTS`.
- **Logo:** Replace `assets/logo.png` to update the Navbar and Footer logo automatically.
