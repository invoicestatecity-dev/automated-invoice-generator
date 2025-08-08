const PDFDocument = require('pdfkit');
const fs = require('fs');
const logger = require('./logger');
const { formatDate } = require('./utils');

/**
 * Generate a PDF invoice buffer from the provided invoice data.
 * Includes company branding, line-item table, and pagination.
 *
 * @param {Object} data - Invoice data
 * @param {string} data.client - Client name
 * @param {string} data.invoiceNumber - Invoice identifier
 * @param {Date} data.date - Invoice date
 * @param {Array} data.items - Array of line items ({ description, quantity, unitPrice })
 * @returns {Promise<Buffer>} A Promise resolving to a PDF buffer
 */
async function generateInvoicePDF(data) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      // Header: Logo & Company Info
      if (process.env.LOGO_PATH && fs.existsSync(process.env.LOGO_PATH)) {
        try {
          doc.image(process.env.LOGO_PATH, 40, 30, { width: 100 });
        } catch (err) {
          logger.warn('Failed to load logo image: %s', err.message);
        }
      }
      doc.fontSize(16).text(process.env.COMPANY_NAME || '', 150, 40);
      doc.fontSize(10).text(process.env.COMPANY_ADDRESS || '', 150, 60);
      doc.text(process.env.COMPANY_CONTACT || '', 150, 75);
      doc.moveDown(2);

      // Invoice Title & Meta
      doc.fontSize(20).text('INVOICE', { align: 'right' });
      doc.fontSize(10)
         .text(`Invoice #: ${data.invoiceNumber}`, { align: 'right' })
         .text(`Date: ${formatDate(data.date)}`, { align: 'right' })
         .moveDown(1.5);

      // Bill To
      doc.fontSize(12).text(`Bill To: ${data.client}`, 40);
      doc.moveDown(1);

      // Line Item Table (manually drawn)
      // Header row
      doc.font('Helvetica-Bold').text('Description', 40, doc.y);
      doc.text('Qty', 300, doc.y);
      doc.text('Unit Price', 350, doc.y);
      doc.text('Amount', 450, doc.y);
      doc.moveDown();

      // Item rows
      let total = 0;
      doc.font('Helvetica');
      data.items.forEach(item => {
        const amount = item.quantity * item.unitPrice;
        total += amount;
        doc.text(item.description, 40, doc.y);
        doc.text(String(item.quantity), 300, doc.y);
        doc.text(`$${item.unitPrice.toFixed(2)}`, 350, doc.y);
        doc.text(`$${amount.toFixed(2)}`, 450, doc.y);
        doc.moveDown();
      });

      // Total row
      doc.font('Helvetica-Bold');
      doc.text('Total', 350, doc.y);
      doc.text(`$${total.toFixed(2)}`, 450, doc.y);

      // Footer: Page numbers
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc.fontSize(8)
           .text(`Page ${i + 1} of ${range.count}`, 0, doc.page.height - 30, { align: 'center' });
      }

      doc.end();
    } catch (err) {
      logger.error('PDF generation failed: %o', err);
      reject(err);
    }
  });
}

module.exports = { generateInvoicePDF };