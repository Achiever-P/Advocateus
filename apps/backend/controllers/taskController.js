import Task from '../models/Task.js';
import { asyncHandler } from '../utils/legal/asyncHandler.js';

// Get all tasks with filtering, searching, and sorting
export const getTasks = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    priority,
    assignedTo,
    createdBy,
    dueDateFrom,
    dueDateTo,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 20,
  } = req.query;

  const userId = req.user._id;
  const userRole = req.user.role;
  // Support firm-level scoping (multi-tenant)
  const firmId =
    req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);

  // Build query based on user role and permissions
  let query = {};

  // Different access levels based on role
  if (userRole === 'admin' || userRole === 'firm') {
    // Admins can see all tasks; Firm users can see only within their firm
    query = userRole === 'firm' && firmId ? { firmId } : {};
  } else if (userRole === 'lawyer' || userRole === 'employee') {
    // Lawyers and employees can see tasks assigned to them or created by them
    query = {
      $and: [
        firmId ? { firmId } : {},
        { $or: [{ assignedTo: userId }, { createdBy: userId }] },
      ].filter(Boolean),
    };
  } else {
    // Clients can only see tasks assigned to them
    query = {
      $and: [firmId ? { firmId } : {}, { assignedTo: userId }].filter(Boolean),
    };
  }

  // Apply filters
  if (status) {
    query.status = status;
  }

  if (priority) {
    query.priority = priority;
  }

  if (assignedTo) {
    query.assignedTo = assignedTo;
  }

  if (createdBy) {
    query.createdBy = createdBy;
  }

  // Date range filter
  if (dueDateFrom || dueDateTo) {
    query.dueDate = {};
    if (dueDateFrom) {
      query.dueDate.$gte = new Date(dueDateFrom);
    }
    if (dueDateTo) {
      query.dueDate.$lte = new Date(dueDateTo);
    }
  }

  // Search functionality
  if (search) {
    const searchClause = {
      $or: [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ],
    };
    // If query already uses $and, push into it; else combine
    if (query.$and) {
      query.$and.push(searchClause);
    } else if (Object.keys(query).length) {
      query = { $and: [query, searchClause] };
    } else {
      query = searchClause;
    }
  }

  // Build sort object
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query with population
  const tasks = await Task.find(query)
    .populate('assignedTo', 'email role', null, { strictPopulate: false })
    .populate('createdBy', 'email role', null, { strictPopulate: false })
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await Task.countDocuments(query);

  res.json({
    success: true,
    data: tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit)),
    },
  });
});

// Get a single task by ID
export const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;

  const task = await Task.findById(id)
    .populate('assignedTo', 'email role', null, { strictPopulate: false })
    .populate('createdBy', 'email role', null, { strictPopulate: false });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Check permissions
  const canAccess =
    userRole === 'admin' ||
    (userRole === 'firm' &&
      (!task.firmId || (firmId && task.firmId?.equals?.(firmId)))) ||
    task.assignedTo._id.equals(userId) ||
    task.createdBy._id.equals(userId);

  if (!canAccess) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  res.json({
    success: true,
    data: task,
  });
});

// Create a new task
export const createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    priority,
    status,
    dueDate,
    assignedTo,
    tags,
    notes,
    estimatedHours,
  } = req.body;

  const userId = req.user._id;
  const userRole = req.user.role;
  const firmId =
    req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);

  // Validate required fields
  if (!title) {
    return res.status(400).json({
      success: false,
      message: 'Title is required',
    });
  }

  // Check if assignedTo is valid (for non-admin users)
  if (assignedTo && userRole !== 'admin' && userRole !== 'firm') {
    // Regular users can only assign tasks to themselves
    if (assignedTo !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only assign tasks to yourself',
      });
    }
  }

  const taskData = {
    title,
    description: description || '',
    priority: priority || 'medium',
    status: status || 'pending',
    dueDate: dueDate ? new Date(dueDate) : null,
    assignedTo: assignedTo || userId,
    createdBy: userId,
    firmId: firmId || null,
    tags: tags || [],
    notes: notes || '',
    estimatedHours: estimatedHours || 0,
  };

  const task = new Task(taskData);
  await task.save();

  // Populate user details
  await task.populate('assignedTo', 'email role', null, {
    strictPopulate: false,
  });
  await task.populate('createdBy', 'email role', null, {
    strictPopulate: false,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
});

// Update a task
export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;
  const firmId =
    req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);

  const task = await Task.findById(id);
  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Check permissions
  const canEdit =
    userRole === 'admin' ||
    (userRole === 'firm' &&
      (!task.firmId || (firmId && task.firmId?.equals?.(firmId)))) ||
    task.assignedTo.equals(userId) ||
    task.createdBy.equals(userId);

  if (!canEdit) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  // Handle status change to completed
  if (req.body.status === 'completed' && task.status !== 'completed') {
    req.body.completedAt = new Date();
  } else if (req.body.status !== 'completed' && task.status === 'completed') {
    req.body.completedAt = null;
  }

  // Prevent cross-tenant updates by scoping update filter if firmId exists
  const updateFilter = { _id: id };
  if (firmId && userRole !== 'admin') {
    updateFilter.firmId = { $in: [firmId, null] };
  }

  const updatedTask = await Task.findOneAndUpdate(updateFilter, req.body, {
    new: true,
    runValidators: true,
  })
    .populate('assignedTo', 'email role', null, { strictPopulate: false })
    .populate('createdBy', 'email role', null, { strictPopulate: false });

  res.json({
    success: true,
    message: 'Task updated successfully',
    data: updatedTask,
  });
});

// Delete a task
export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;
  const firmId =
    req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);

  const task = await Task.findById(id);
  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Check permissions - only creator or admin can delete
  const canDelete =
    userRole === 'admin' ||
    (userRole === 'firm' &&
      (!task.firmId || (firmId && task.firmId?.equals?.(firmId)))) ||
    task.createdBy.equals(userId);

  if (!canDelete) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  // Scope delete by firm when applicable
  const deleteFilter = { _id: id };
  if (firmId && userRole !== 'admin') {
    deleteFilter.firmId = { $in: [firmId, null] };
  }

  await Task.findOneAndDelete(deleteFilter);

  res.json({
    success: true,
    message: 'Task deleted successfully',
  });
});

// Toggle task completion status
export const toggleTaskStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;
  const userRole = req.user.role;
  const firmId =
    req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);

  const task = await Task.findById(id);
  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Check permissions
  const canToggle =
    userRole === 'admin' ||
    (userRole === 'firm' &&
      (!task.firmId || (firmId && task.firmId?.equals?.(firmId)))) ||
    task.assignedTo.equals(userId) ||
    task.createdBy.equals(userId);

  if (!canToggle) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  // Toggle status
  const newStatus = task.status === 'completed' ? 'pending' : 'completed';
  const completedAt = newStatus === 'completed' ? new Date() : null;

  // Scope toggle update by firm when applicable
  const toggleFilter = { _id: id };
  if (firmId && userRole !== 'admin') {
    toggleFilter.firmId = { $in: [firmId, null] };
  }

  const updatedTask = await Task.findOneAndUpdate(
    toggleFilter,
    { status: newStatus, completedAt },
    { new: true, runValidators: true }
  )
    .populate('assignedTo', 'email role', null, { strictPopulate: false })
    .populate('createdBy', 'email role', null, { strictPopulate: false });

  res.json({
    success: true,
    message: `Task ${newStatus}`,
    data: updatedTask,
  });
});

// Get task statistics
export const getTaskStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const userRole = req.user.role;
  const firmId =
    req.user.firmId || (req.user.role === 'firm' ? req.user._id : null);

  // Build query based on user role
  let query = {};
  if (userRole === 'firm') {
    query = firmId ? { firmId } : {};
  } else if (userRole !== 'admin') {
    query = {
      $and: [
        firmId ? { firmId } : {},
        { $or: [{ assignedTo: userId }, { createdBy: userId }] },
      ].filter(Boolean),
    };
  }

  const stats = await Task.aggregate([
    { $match: query },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  // Get overdue tasks count
  const overdueCount = await Task.countDocuments({
    ...query,
    dueDate: { $lt: new Date() },
    status: { $ne: 'completed' },
  });

  // Get tasks due today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dueTodayCount = await Task.countDocuments({
    ...query,
    dueDate: { $gte: today, $lt: tomorrow },
    status: { $ne: 'completed' },
  });

  // Format stats
  const statusStats = {};
  stats.forEach((stat) => {
    statusStats[stat._id] = stat.count;
  });

  res.json({
    success: true,
    data: {
      statusStats,
      overdueCount,
      dueTodayCount,
    },
  });
});
