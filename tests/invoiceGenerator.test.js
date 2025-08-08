const { generateInvoicePDF } = require('../src/invoiceGenerator');

describe('generateInvoicePDF', () => {
  it('returns a Buffer for valid invoice data', async () => {
    const buffer = await generateInvoicePDF({
      client: 'Test Client',
      invoiceNumber: 'INV-1000',
      date: new Date(),
      items: [
        { description: 'Service A', quantity: 2, unitPrice: 50 },
        { description: 'Service B', quantity: 1, unitPrice: 75 }
      ]
    });
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(0);
  });
});