import Invoice from '../models/invoiceModel.js';
import PDFDocument from 'pdfkit';
import nodemailer from 'nodemailer';

// ✅ Create Invoice
const createInvoice = async (req, res) => {
  try {
    console.log('Incoming invoice payload:', req.body);

    const requiredFields = [
      'invoiceNumber',
      'clientName',
      'clientEmail',
      'lawyerName',
      'lawyerEmail',
      'totalAmount',
      'dateIssued',
      'services',
    ];

    for (let field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({ error: `${field} is required.` });
      }
    }

    if (!Array.isArray(req.body.services) || req.body.services.length === 0) {
      return res
        .status(400)
        .json({ error: 'At least one service is required.' });
    }

    for (let [i, svc] of req.body.services.entries()) {
      if (
        !svc.description ||
        typeof svc.quantity !== 'number' ||
        typeof svc.price !== 'number'
      ) {
        return res.status(400).json({ error: `Invalid service at index ${i}` });
      }
    }

    const existingInvoice = await Invoice.findOne({
      invoiceNumber: req.body.invoiceNumber,
    });
    if (existingInvoice) {
      return res
        .status(400)
        .json({ error: 'Invoice with this number already exists.' });
    }

    const invoice = new Invoice({
      ...req.body,
      createdBy: req.user._id, // ✅ Add creator
      createdByRole: req.user.role, // Optional, for filtering by role
    });
    await invoice.save();
    res.status(201).json(invoice);
  } catch (err) {
    console.error('Error creating invoice:', err);
    res.status(400).json({ error: err.message });
  }
};

const getInvoices = async (req, res) => {
  try {
    const user = req.user;
    let query = {};

    if (user.role === 'client' || user.role === 'firm') {
      query.clientEmail = user.email;
    } else if (['lawyer', 'employee'].includes(user.role)) {
      query.createdBy = user._id;
    } // admin sees all

    const invoices = await Invoice.find(query);
    console.log(`[getInvoices] Role: ${user.role} | Query:`, query);
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ message: 'Invoice deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getInvoiceSummary = async (req, res) => {
  try {
    const totalInvoices = await Invoice.countDocuments();
    const paid = await Invoice.countDocuments({ status: 'Paid' });
    const pending = await Invoice.countDocuments({ status: 'Pending' });
    const overdue = await Invoice.countDocuments({ status: 'Overdue' });
    const revenue = await Invoice.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    res.json({
      totalInvoices,
      paid,
      pending,
      overdue,
      totalRevenue: revenue[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const generateInvoicePDF = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    const doc = new PDFDocument();
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Invoice-${invoice.invoiceNumber}.pdf`
    );
    res.setHeader('Content-Type', 'application/pdf');

    doc.pipe(res);
    doc
      .fontSize(20)
      .text(`Invoice: ${invoice.invoiceNumber}`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Client: ${invoice.clientName}`);
    doc.text(`Date: ${invoice.dateIssued.toISOString().split('T')[0]}`);
    doc.text(`Status: ${invoice.status}`);
    doc.moveDown();
    doc.text('Services:');
    doc.moveDown();
    invoice.services.forEach((service) => {
      doc.text(
        `${service.description} - Quantity: ${service.quantity} - Price: ₹${service.price} - Total: ₹${service.quantity * service.price}`
      );
    });
    doc.moveDown();
    doc
      .fontSize(16)
      .text(`Total Amount: ₹${invoice.totalAmount}`, { align: 'right' });
    doc.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const sendInvoiceEmail = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: invoice.clientEmail,
      subject: `Invoice ${invoice.invoiceNumber}`,
      text: `Dear ${invoice.clientName},\n\nPlease find your invoice of amount ₹${invoice.totalAmount}.\nStatus: ${invoice.status}\n\nThank you!`,
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: 'Email sent successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
  getInvoiceSummary,
  generateInvoicePDF,
  sendInvoiceEmail,
};
