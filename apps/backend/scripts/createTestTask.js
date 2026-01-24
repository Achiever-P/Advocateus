import mongoose from 'mongoose';
import Task from '../models/Task.js';
import User from '../models/user.js';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/advocateus', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const createTestTask = async () => {
  try {
    // Find an employee user
    const employee = await User.findOne({ role: 'employee' });

    if (!employee) {
      console.log('No employee found. Please create an employee user first.');
      return;
    }

    console.log('Found employee:', employee.email);

    // Create a test task
    const testTask = new Task({
      title: 'Test Task for Employee Dashboard',
      description:
        'This is a test task to verify the employee dashboard functionality',
      priority: 'medium',
      status: 'pending',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      assignedTo: employee._id,
      createdBy: employee._id,
      tags: ['test', 'dashboard'],
      notes: 'Test task for debugging employee dashboard',
    });

    await testTask.save();
    console.log('Test task created successfully:', testTask._id);

    // List all tasks
    const allTasks = await Task.find().populate('assignedTo', 'email role');
    console.log(
      'All tasks in database:',
      allTasks.map((t) => ({
        id: t._id,
        title: t.title,
        status: t.status,
        assignedTo: t.assignedTo?.email,
        createdBy: t.createdBy,
      }))
    );
  } catch (error) {
    console.error('Error creating test task:', error);
  } finally {
    mongoose.connection.close();
  }
};

createTestTask();
