# Automated Invoice Generator

This repository contains a production‑ready Node.js microservice for generating beautifully formatted PDF invoices and emailing them automatically. It supports branded headers with your company logo and contact details, a tabular list of line items with quantities and pricing, a grand total row, and page numbering.  
It also includes optional Stripe integration for paid invoices and continuous integration with GitHub Actions.

## Features

- **Webhook‑driven**: Accepts JSON POST requests containing client information, invoice number, date, and items.
- **Rich PDF formatting**: Uses [pdfkit](https://github.com/foliojs/pdfkit) and [pdfkit-table](https://github.com/omackennes/pdfkit-table) to create professional invoices complete with headers, tables, and pagination.
- **Company branding**: Environment variables control the company name, address, contact details, and logo path.
- **Email delivery**: Sends invoices via [SendGrid](https://sendgrid.com) with a customizable sender address.
- **Stripe checkout**: Optional endpoint to generate Stripe Checkout sessions for paid invoices.
- **Dockerized**: Includes a `Dockerfile` and `.dockerignore` for easy deployment on container platforms.
- **Testing & linting**: Includes a Jest test and ESLint configuration. A GitHub Actions workflow runs linting and tests on each push.

## Quickstart

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/automated-invoice-generator.git
   cd automated-invoice-generator
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Configure environment**
   - Copy `.env.example` to `.env` and fill in the required values:
     - `SENDGRID_API_KEY` and `FROM_EMAIL` for email sending
     - `COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_CONTACT` for branding
     - `LOGO_PATH` pointing to a PNG logo
     - Optional: `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, and `DOMAIN` for Stripe integration
   ```bash
   cp .env.example .env
   # edit .env with your values
   ```
4. **Run locally**
   ```bash
   npm run dev
   # or with Docker
   docker build -t invoice-svc .
   docker run --env-file .env -p 3000:3000 invoice-svc
   ```
5. **Deploy**
   - Deploy to a platform like Railway, Render, Heroku, or AWS.  
   - Make sure to set the same environment variables in your deployment dashboard.

## Usage

### Generate a payment link
If Stripe is configured, request a checkout session URL:

```bash
curl -X POST https://your-domain/create-checkout-session
```
Response:
```json
{ "url": "https://checkout.stripe.com/pay/cs_test_..." }
```

### Generate and email an invoice
Send a POST request to `/webhook` with JSON body:

```json
{
  "client": "Acme Corp",
  "email": "billing@acme.com",
  "invoiceNumber": "INV-1001",
  "date": "2025-08-07",
  "items": [
    { "description": "Design Services", "quantity": 2, "unitPrice": 150 },
    { "description": "Hosting", "quantity": 1, "unitPrice": 50 }
  ]
}
```

The service returns `{ "message": "Invoice emailed." }` upon success and sends an email with the PDF attached to the provided address.

## License

This project is provided for demonstration purposes. Adapt and use it responsibly.