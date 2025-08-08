require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const sgMail = require('@sendgrid/mail');
const Stripe = require('stripe');
const { generateInvoicePDF } = require('./invoiceGenerator');
const logger = require('./logger');
const { formatDate } = require('./utils');

// Initialize SendGrid
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Initialize Stripe if secret key provided
const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

const app = express();
app.use(bodyParser.json());

// Health check endpoint
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: Date.now() }));

/**
 * Create a Stripe Checkout Session.
 * Requires STRIPE_SECRET_KEY, STRIPE_PRICE_ID, and DOMAIN env vars.
 */
app.post('/create-checkout-session', async (req, res) => {
  if (!stripe) {
    return res.status(501).json({ error: 'Stripe not configured' });
  }
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: process.env.STRIPE_PRICE_ID, quantity: 1 }],
      mode: 'payment',
      success_url: `${process.env.DOMAIN}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.DOMAIN}/cancel`
    });
    res.json({ url: session.url });
  } catch (err) {
    logger.error('Error creating Stripe checkout session: %o', err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

/**
 * Webhook endpoint to generate and email the invoice.
 * Expects JSON body with: client, email, invoiceNumber, date, items[]
 */
app.post('/webhook', async (req, res) => {
  const { client, email, invoiceNumber, date, items } = req.body;
  if (!client || !email || !invoiceNumber || !date || !items) {
    logger.warn('Invalid payload: %o', req.body);
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const invoiceData = { client, invoiceNumber, date: new Date(date), items };
    const pdfBuffer = await generateInvoicePDF(invoiceData);
    const msg = {
      to: email,
      from: process.env.FROM_EMAIL,
      subject: `Invoice #${invoiceNumber} for ${client}`,
      text: `Hi ${client},\n\nPlease find attached Invoice #${invoiceNumber} dated ${formatDate(invoiceData.date)}.\n\nThank you for your business!`,
      attachments: [
        {
          content: pdfBuffer.toString('base64'),
          filename: `invoice-${invoiceNumber}.pdf`,
          type: 'application/pdf'
        }
      ]
    };
    await sgMail.send(msg);
    logger.info('Invoice #%s sent to %s', invoiceNumber, email);
    res.json({ message: 'Invoice emailed.' });
  } catch (err) {
    logger.error('Error sending invoice: %o', err);
    res.status(500).json({ error: 'Failed to send invoice' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => logger.info('Server listening on port %d', PORT));