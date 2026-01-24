import Client from '../../models/legal/Client.js';
import User from '../../models/user.js';

// Create a new client
export const createClient = async (req, res) => {
  try {
    const { email, ...clientData } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required.' });
    }

    // Check if a client with this email already exists
    let existingClient = await Client.findOne({ email });
    if (existingClient) {
      // If the current lawyer is not already associated, add them
      if (!existingClient.associated_lawyers.includes(req.user._id)) {
        existingClient.associated_lawyers.push(req.user._id);
        await existingClient.save();
        return res.status(200).json({
          message:
            'Client already exists. Associated current lawyer with client.',
          client: existingClient,
        });
      } else {
        return res.status(200).json({
          message:
            'Client already exists and is already associated with this lawyer.',
          client: existingClient,
        });
      }
    }

    // If email is provided, try to find the corresponding User document
    let userId = null;
    console.log(`🔍 Looking for User with email: ${email}`);
    const user = await User.findOne({ email: email, role: 'client' });
    if (user) {
      userId = user._id;
      console.log(`✅ Found User with ID: ${userId} for email: ${email}`);
    } else {
      console.log(`❌ No User found with email: ${email} and role: client`);
    }

    const client = new Client({
      ...clientData,
      email: email,
      created_by: req.user._id,
      associated_lawyers: [req.user._id],
      userId: userId, // Set the userId if found
    });

    await client.save();

    console.log(
      `✅ Created client with ID: ${client._id}, userId: ${client.userId}`
    );
    res.status(201).json(client);
  } catch (err) {
    console.error('❌ Error creating client:', err);
    res.status(400).json({ error: err.message });
  }
};

// Get all clients (with optional email filter)
export const getClients = async (req, res) => {
  try {
    const { email } = req.query;
    const userRole = req.user?.role;
    let query = {};

    // ✅ If email is provided, always filter by email first
    if (email) {
      query.email = email;
      console.log(`🔍 Filtering clients by email: ${email}`);
    } else {
      // ✅ Role-based restrictions
      if (userRole === 'lawyer' || userRole === 'employee') {
        query.associated_lawyers = req.user._id; // show only clients linked to that lawyer/employee
      }
      // ✅ Admins and firms can see all clients (no filter)
      // ✅ Clients should only see themselves
      else if (userRole === 'client') {
        query.userId = req.user._id;
      }
    }

    // ✅ Fetch clients with proper population
    const clients = await Client.find(query)
      .populate('associated_lawyers', 'name email role')
      .populate('userId', '_id email name role');

    if (email) {
      console.log(`✅ Found ${clients.length} clients with email: ${email}`);
    }

    res.json(clients);
  } catch (err) {
    console.error('❌ Error getting clients:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get a client by ID
export const getClientById = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate('associated_lawyers', 'name email')
      .populate('userId', '_id email name role'); // Populate userId information
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update a client
export const updateClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json(client);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete a client
export const deleteClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json({ message: 'Client deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Utility function to fix existing clients with missing userId
export const fixClientUserIds = async (req, res) => {
  try {
    console.log('🔧 Starting to fix client userIds...');

    // Find all clients without userId
    const clientsWithoutUserId = await Client.find({
      userId: { $exists: false },
    });
    console.log(`Found ${clientsWithoutUserId.length} clients without userId`);

    let fixedCount = 0;

    for (const client of clientsWithoutUserId) {
      if (client.email) {
        console.log(`🔍 Looking for User with email: ${client.email}`);
        const user = await User.findOne({
          email: client.email,
          role: 'client',
        });

        if (user) {
          await Client.findByIdAndUpdate(client._id, { userId: user._id });
          console.log(`✅ Fixed client ${client._id} with userId: ${user._id}`);
          fixedCount++;
        } else {
          console.log(
            `❌ No User found for client ${client._id} with email: ${client.email}`
          );
        }
      }
    }

    console.log(
      `🎉 Fixed ${fixedCount} out of ${clientsWithoutUserId.length} clients`
    );
    res.json({
      message: `Fixed ${fixedCount} clients`,
      totalClients: clientsWithoutUserId.length,
      fixedCount: fixedCount,
    });
  } catch (err) {
    console.error('❌ Error fixing client userIds:', err);
    res.status(500).json({ error: err.message });
  }
};
