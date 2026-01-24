import Invoice from '../models/invoiceModel.js';

async function generateInvoiceNumber() {
  const count = await Invoice.countDocuments();
  const newNumber = count + 1;
  return `INV-2025-${newNumber.toString().padStart(3, '0')}`;
}

export default generateInvoiceNumber;
