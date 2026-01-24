// models/Employee.js
const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  role: { type: String, enum: ['employee', 'admin'], default: 'employee' },
});

module.exports = mongoose.model('Employee', EmployeeSchema);
