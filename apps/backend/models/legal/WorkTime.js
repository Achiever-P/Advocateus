import mongoose from 'mongoose';

const WorkTimeSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true,
  },
  clockIn: { type: Date, required: true },
  clockOut: { type: Date },
});

const WorkTime = mongoose.model('WorkTime', WorkTimeSchema);
export default WorkTime;
