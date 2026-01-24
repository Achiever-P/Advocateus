import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/v1';
const AUTH_TOKEN = 'your-jwt-token-here'; // Replace with actual token

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    Authorization: `Bearer ${AUTH_TOKEN}`,
    'Content-Type': 'application/json',
  },
});

const testTaskApi = async () => {
  console.log('🧪 Testing Task API...\n');

  try {
    // Test 1: Create a task
    console.log('1. Creating a new task...');
    const newTask = {
      title: 'Test Task',
      description: 'This is a test task for API testing',
      priority: 'medium',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      tags: ['test', 'api'],
    };

    const createResponse = await api.post('/tasks', newTask);
    console.log('✅ Task created:', createResponse.data.data._id);

    const taskId = createResponse.data.data._id;

    // Test 2: Get all tasks
    console.log('\n2. Getting all tasks...');
    const getTasksResponse = await api.get('/tasks');
    console.log(
      '✅ Tasks retrieved:',
      getTasksResponse.data.data.length,
      'tasks'
    );

    // Test 3: Get task by ID
    console.log('\n3. Getting task by ID...');
    const getTaskResponse = await api.get(`/tasks/${taskId}`);
    console.log('✅ Task retrieved:', getTaskResponse.data.data.title);

    // Test 4: Update task
    console.log('\n4. Updating task...');
    const updateData = {
      title: 'Updated Test Task',
      description: 'This task has been updated',
      priority: 'high',
    };

    const updateResponse = await api.put(`/tasks/${taskId}`, updateData);
    console.log('✅ Task updated:', updateResponse.data.data.title);

    // Test 5: Toggle task status
    console.log('\n5. Toggling task status...');
    const toggleResponse = await api.patch(`/tasks/${taskId}/toggle`);
    console.log('✅ Task status toggled to:', toggleResponse.data.data.status);

    // Test 6: Get task statistics
    console.log('\n6. Getting task statistics...');
    const statsResponse = await api.get('/tasks/stats');
    console.log('✅ Task stats:', statsResponse.data.data);

    // Test 7: Search and filter tasks
    console.log('\n7. Testing search and filters...');
    const searchResponse = await api.get('/tasks', {
      params: {
        search: 'test',
        status: 'completed',
        priority: 'high',
        sortBy: 'createdAt',
        sortOrder: 'desc',
      },
    });
    console.log('✅ Search results:', searchResponse.data.data.length, 'tasks');

    // Test 8: Delete task
    console.log('\n8. Deleting task...');
    const deleteResponse = await api.delete(`/tasks/${taskId}`);
    console.log('✅ Task deleted successfully');

    console.log('\n🎉 All tests passed! Task API is working correctly.');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);

    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
};

// Run the tests
testTaskApi();
