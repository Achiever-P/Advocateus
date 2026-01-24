// src/utils/generatePDF.js

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const generatePDF = (invoice) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Invoice', 14, 22);

  doc.setFontSize(12);
  doc.text(`Invoice Number: ${invoice.invoiceNumber}`, 14, 32);
  doc.text(`Client Name: ${invoice.clientName}`, 14, 40);
  doc.text(`Date Issued: ${invoice.dateIssued}`, 14, 48);
  doc.text(`Status: ${invoice.status}`, 14, 56);
  doc.text(`Total Amount: ₹${invoice.totalAmount.toFixed(2)}`, 14, 64);

  const tableColumn = ['Description', 'Quantity', 'Price', 'Total'];
  const tableRows = [];

  invoice.services.forEach((item) => {
    const rowData = [
      item.description,
      item.quantity,
      `₹${item.price.toFixed(2)}`,
      `₹${(item.quantity * item.price).toFixed(2)}`,
    ];
    tableRows.push(rowData);
  });

  autoTable(doc, {
    startY: 75,
    head: [tableColumn],
    body: tableRows,
  });

  doc.save(`${invoice.invoiceNumber}.pdf`);
};

export default generatePDF;
