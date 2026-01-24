import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Lawyer from '../models/legal/Lawyer.js';
import LawyerTask from '../models/legal/Task.js';

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/advocateus';

const createSampleTasks = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find a lawyer to assign tasks to
    const lawyer = await Lawyer.findOne();
    if (!lawyer) {
      console.log('❌ No lawyer found. Please create a lawyer first.');
      return;
    }

    console.log(`✅ Found lawyer: ${lawyer.name || lawyer.email}`);

    // Sample priority tasks
    const sampleTasks = [
      {
        lawyerId: lawyer._id,
        title: 'Client consultation follow-up',
        description:
          'Send follow-up email with consultation summary and next steps',
        status: 'completed',
        dueDate: new Date('2025-08-02'),
        createdAt: new Date('2025-08-01'),
      },
      {
        lawyerId: lawyer._id,
        title: 'Review Wilson v. State case files',
        description:
          'Complete review of all evidence and prepare preliminary analysis',
        status: 'pending',
        dueDate: new Date('2025-08-05'),
        createdAt: new Date('2025-08-01'),
      },
      {
        lawyerId: lawyer._id,
        title: 'Draft contract for Hernandez Estate',
        description: 'Prepare estate planning documents and review with client',
        status: 'in_progress',
        dueDate: new Date('2025-08-07'),
        createdAt: new Date('2025-08-01'),
      },
      {
        lawyerId: lawyer._id,
        title: 'Court filing deadline - Smith case',
        description:
          'Submit motion for summary judgment in Smith v. Corporation',
        status: 'pending',
        dueDate: new Date('2025-08-10'),
        createdAt: new Date('2025-08-01'),
      },
      {
        lawyerId: lawyer._id,
        title: 'Client meeting preparation',
        description:
          'Prepare presentation and gather documents for Johnson case meeting',
        status: 'pending',
        dueDate: new Date('2025-08-12'),
        createdAt: new Date('2025-08-01'),
      },
    ];

    // Clear existing tasks for this lawyer
    await LawyerTask.deleteMany({ lawyerId: lawyer._id });
    console.log('✅ Cleared existing tasks');

    // Create new tasks
    const createdTasks = await LawyerTask.insertMany(sampleTasks);
    console.log(`✅ Created ${createdTasks.length} sample tasks:`);

    createdTasks.forEach((task, index) => {
      console.log(
        `${index + 1}. ${task.title} - ${
          task.status
        } - Due: ${task.dueDate.toLocaleDateString()}`
      );
    });

    console.log('\n🎉 Sample tasks created successfully!');
    console.log(
      'You can now view these tasks in the Priority Tasks dashboard.'
    );
  } catch (error) {
    console.error('❌ Error creating sample tasks:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
};

// Run the script
createSampleTasks();
