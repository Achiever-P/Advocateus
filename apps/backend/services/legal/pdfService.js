import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';

export const generatePDF = async (invoice, pdfPath) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();

    const writeStream = fs.createWriteStream(pdfPath);
    doc.pipe(writeStream);

    // Invoice header
    doc.fontSize(20).text('Invoice', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Invoice Number: ${invoice.invoiceNumber}`);
    doc.text(`Client Name: ${invoice.clientName}`);
    doc.text(`Date Issued: ${invoice.dateIssued.toDateString()}`);
    doc.text(`Status: ${invoice.status}`);
    doc.moveDown();

    // Services Table Header
    doc.fontSize(14).text('Services');
    doc.moveDown(0.5);
    doc.fontSize(12);

    invoice.services.forEach((service, index) => {
      doc.text(`Service ${index + 1}`);
      doc.text(`  Description: ${service.description}`);
      doc.text(`  Quantity: ${service.quantity}`);
      doc.text(`  Price: ₹${service.price.toFixed(2)}`);
      doc.text(`  Total: ₹${(service.quantity * service.price).toFixed(2)}`);
      doc.moveDown(0.5);
    });

    doc.moveDown();
    doc.fontSize(14).text(`Total Amount: ₹${invoice.totalAmount.toFixed(2)}`, {
      align: 'right',
    });

    doc.end();

    writeStream.on('finish', () => {
      resolve();
    });

    writeStream.on('error', (err) => {
      reject(err);
    });
  });
};
