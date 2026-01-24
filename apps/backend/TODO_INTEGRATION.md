# ToDo List Backend Integration

This document describes the complete ToDo list backend integration for the AdvocateUs application.

## 🏗️ Architecture Overview

The ToDo list system is built with:

- **Backend**: Express.js with MongoDB/Mongoose
- **Authentication**: JWT-based with role-based access control
- **API**: RESTful endpoints with comprehensive filtering and search
- **Frontend**: React with Axios for API communication

## 📁 File Structure

```
apps/backend/
├── models/
│   └── Task.js                    # Task data model
├── controllers/
│   └── taskController.js          # Task business logic
├── routes/
│   └── taskRoutes.js              # Task API routes
├── scripts/
│   └── testTaskApi.js             # API testing script
└── TODO_INTEGRATION.md            # This documentation

apps/frontend/src/
├── api/
│   ├── legal/
│   │   └── taskApi.js             # Legal portal task API
│   └── client/
│       └── taskApi.js             # Client portal task API
└── components/
    └── common/
        ├── ToDoList.jsx           # Main ToDo component
        └── ToDoList.css           # Component styles
```

## 🗄️ Database Schema

### Task Model (`models/Task.js`)

```javascript
{
  title: String,           // Required - Task title
  description: String,     // Optional - Task description
  priority: String,        // Enum: ['low', 'medium', 'high', 'urgent']
  status: String,          // Enum: ['pending', 'in-progress', 'completed', 'cancelled']
  dueDate: Date,          // Optional - Due date
  completedAt: Date,      // Auto-set when status changes to completed
  assignedTo: ObjectId,   // Required - User assigned to task
  createdBy: ObjectId,    // Required - User who created task
  tags: [String],         // Optional - Array of tags
  attachments: [{         // Optional - File attachments
    filename: String,
    url: String,
    uploadedAt: Date
  }],
  notes: String,          // Optional - Additional notes
  estimatedHours: Number, // Optional - Estimated time
  actualHours: Number,    // Optional - Actual time spent
  timestamps: true        // createdAt, updatedAt
}
```

### Virtual Fields

- `isOverdue`: Boolean - Checks if task is overdue
- `daysUntilDue`: Number - Days until due date

### Indexes

- `{ assignedTo: 1, status: 1 }` - For user task queries
- `{ dueDate: 1 }` - For date-based queries
- `{ priority: 1 }` - For priority filtering
- `{ createdBy: 1 }` - For creator queries

## 🔌 API Endpoints

### Base URL: `/api/v1/tasks`

| Method | Endpoint      | Description                | Auth Required |
| ------ | ------------- | -------------------------- | ------------- |
| GET    | `/`           | Get all tasks with filters | ✅            |
| GET    | `/stats`      | Get task statistics        | ✅            |
| GET    | `/:id`        | Get single task            | ✅            |
| POST   | `/`           | Create new task            | ✅            |
| PUT    | `/:id`        | Update task                | ✅            |
| PATCH  | `/:id/toggle` | Toggle completion status   | ✅            |
| DELETE | `/:id`        | Delete task                | ✅            |

### Query Parameters

#### GET `/api/v1/tasks`

```javascript
{
  search: String,        // Search in title, description, tags
  status: String,        // Filter by status
  priority: String,      // Filter by priority
  assignedTo: ObjectId,  // Filter by assigned user
  createdBy: ObjectId,   // Filter by creator
  dueDateFrom: Date,     // Filter by date range
  dueDateTo: Date,       // Filter by date range
  sortBy: String,        // Sort field (createdAt, dueDate, priority, title)
  sortOrder: String,     // 'asc' or 'desc'
  page: Number,          // Page number (default: 1)
  limit: Number          // Items per page (default: 20)
}
```

### Response Format

```javascript
{
  success: Boolean,
  data: Array|Object,
  pagination?: {
    page: Number,
    limit: Number,
    total: Number,
    pages: Number
  },
  message?: String
}
```

## 🔐 Authentication & Authorization

### Role-Based Access Control

| Role            | Can View           | Can Create | Can Edit           | Can Delete   |
| --------------- | ------------------ | ---------- | ------------------ | ------------ |
| Admin/Firm      | All tasks          | Any user   | Any task           | Any task     |
| Lawyer/Employee | Assigned + Created | Self only  | Assigned + Created | Created only |
| Client          | Assigned only      | Self only  | Assigned only      | Created only |

### Authentication Middleware

All endpoints require JWT authentication via `verifyJwt` middleware.

## 🎯 Features

### ✅ Core Features

- **CRUD Operations**: Create, read, update, delete tasks
- **Status Management**: Toggle completion status
- **Priority Levels**: Low, medium, high, urgent
- **Due Dates**: Set and track due dates
- **Tags**: Categorize tasks with tags
- **Assignments**: Assign tasks to users

### 🔍 Advanced Features

- **Search**: Full-text search across title, description, tags
- **Filtering**: Filter by status, priority, assigned user, creator
- **Sorting**: Sort by any field in ascending/descending order
- **Pagination**: Efficient pagination for large datasets
- **Statistics**: Get task statistics and analytics
- **Overdue Detection**: Automatic overdue task identification

### 📱 Frontend Integration

- **Responsive Design**: Works on desktop and mobile
- **Real-time Updates**: Immediate UI updates after API calls
- **Error Handling**: Comprehensive error handling and user feedback
- **Loading States**: Loading indicators for better UX
- **Modal Dialogs**: Edit tasks in modal dialogs

## 🚀 Usage Examples

### Creating a Task

```javascript
const newTask = {
  title: 'Review legal documents',
  description: 'Review and approve client contracts',
  priority: 'high',
  dueDate: '2024-01-15',
  tags: ['legal', 'review', 'urgent'],
};

const response = await taskApi.createTask(newTask);
```

### Getting Tasks with Filters

```javascript
const filters = {
  search: 'legal',
  status: 'pending',
  priority: 'high',
  sortBy: 'dueDate',
  sortOrder: 'asc',
};

const response = await taskApi.getTasks(filters);
```

### Toggling Task Status

```javascript
const response = await taskApi.toggleTaskStatus(taskId);
```

## 🧪 Testing

### Manual Testing

Use the provided test script:

```bash
cd apps/backend
node scripts/testTaskApi.js
```

### API Testing

Test all endpoints with the provided test script. Make sure to:

1. Replace `AUTH_TOKEN` with a valid JWT token
2. Ensure the backend server is running
3. Check MongoDB connection

## 🔧 Configuration

### Environment Variables

No additional environment variables required. Uses existing MongoDB connection.

### Database Setup

The Task model will be automatically created when the application starts.

## 📊 Performance Considerations

### Indexes

- Optimized indexes for common query patterns
- Compound indexes for multi-field queries
- Text indexes for search functionality

### Pagination

- Default limit of 20 items per page
- Configurable page size
- Efficient skip/limit queries

### Caching

- Consider implementing Redis caching for frequently accessed data
- Cache task statistics and user-specific data

## 🔄 Integration Points

### Existing Systems

- **User System**: Integrates with existing user authentication
- **Role System**: Uses existing role-based permissions
- **Notification System**: Can be extended to send task notifications
- **Calendar System**: Can be integrated with appointment scheduling

### Future Enhancements

- **File Attachments**: Support for file uploads
- **Comments**: Task comments and discussions
- **Time Tracking**: Built-in time tracking for tasks
- **Notifications**: Email/SMS notifications for due dates
- **Calendar Integration**: Sync with Google Calendar
- **Reporting**: Advanced analytics and reporting

## 🐛 Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Ensure JWT token is valid
   - Check token expiration
   - Verify user role permissions

2. **Database Errors**
   - Check MongoDB connection
   - Verify database permissions
   - Check for schema validation errors

3. **API Errors**
   - Validate request body format
   - Check required fields
   - Verify date formats

### Debug Mode

Enable debug logging in the controller for detailed error information.

## 📝 API Documentation

For complete API documentation, see the individual controller and route files:

- `controllers/taskController.js` - Business logic
- `routes/taskRoutes.js` - Route definitions
- `models/Task.js` - Data model

## 🤝 Contributing

When adding new features to the ToDo system:

1. Update the Task model if needed
2. Add controller methods for new functionality
3. Create corresponding routes
4. Update frontend API service
5. Add tests for new functionality
6. Update this documentation

## 📞 Support

For questions or issues with the ToDo integration:

1. Check the troubleshooting section
2. Review the API documentation
3. Test with the provided test script
4. Check server logs for detailed error information
