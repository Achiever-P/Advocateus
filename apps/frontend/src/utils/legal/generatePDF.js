// src/utils/generatePDF.js

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const generatePDF = (invoice) => {
  const doc = new jsPDF();

  // Company Info (top right)
  doc.setFontSize(18);
  doc.text('INVOICE', 14, 20);
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Company Name', 150, 16, { align: 'left' });
  doc.setFont(undefined, 'normal');
  doc.text('123 Business Street', 150, 22, { align: 'left' });
  doc.text('City, State 12345', 150, 28, { align: 'left' });

  // Invoice Number & Bill To
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text(`Invoice #${invoice.invoiceNumber}`, 14, 30);
  doc.setFont(undefined, 'normal');

  doc.setFont(undefined, 'bold');
  doc.text('Bill To:', 14, 40);
  doc.setFont(undefined, 'normal');
  doc.text(invoice.clientName || 'Client Name', 14, 46);
  doc.text(invoice.clientAddress || 'Client Address', 14, 52);
  doc.text(invoice.clientCityZip || 'City, State ZIP', 14, 58);

  // Invoice meta
  doc.setFontSize(11);
  doc.text(`Date Issued: ${invoice.dateIssued || ''}`, 14, 66);
  doc.text(`Status: ${invoice.status || ''}`, 14, 72);

  // Table
  const tableColumn = ['Description', 'Quantity', 'Unit Price', 'Total'];
  const tableRows = [];
  invoice.services.forEach((item) => {
    tableRows.push([
      item.description,
      item.quantity,
      'INR ' +
        Number(item.price).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
        }),
      'INR ' +
        Number(item.quantity * item.price).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
        }),
    ]);
  });

  // Calculate totals
  const subtotal = invoice.services.reduce(
    (sum, s) => sum + s.quantity * s.price,
    0
  );
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  autoTable(doc, {
    startY: 80,
    head: [tableColumn],
    body: tableRows,
    styles: { fontSize: 11 },
    headStyles: { fillColor: [243, 244, 246], textColor: 0, fontStyle: 'bold' },
    bodyStyles: { textColor: 0 },
    theme: 'grid',
    margin: { left: 14, right: 14 },
    didDrawPage: (data) => {
      // Add totals below the table
      let finalY = data.cursor.y + 6;
      doc.setFontSize(12);
      doc.setFont(undefined, 'normal');
      doc.text('Subtotal', 140, finalY, { align: 'right' });
      doc.text(
        'INR ' + subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
        180,
        finalY,
        { align: 'right' }
      );
      finalY += 8;
      doc.text('Tax (10%)', 140, finalY, { align: 'right' });
      doc.text(
        'INR ' + tax.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
        180,
        finalY,
        { align: 'right' }
      );
      finalY += 8;
      doc.setFont(undefined, 'bold');
      doc.text('Total', 140, finalY, { align: 'right' });
      doc.text(
        'INR ' + total.toLocaleString('en-IN', { minimumFractionDigits: 2 }),
        180,
        finalY,
        { align: 'right' }
      );
      doc.setFont(undefined, 'normal');
    },
  });

  doc.save(`${invoice.invoiceNumber}.pdf`);
};

export default generatePDF;
