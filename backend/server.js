const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.JWT_SECRET || 'iot_super_secret_key';

app.use(cors());
app.use(express.json());

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token missing' });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.userId = user.userId;
    next();
  });
};

// --- AUTH ROUTERS ---

// Signup
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const result = await db.run(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );

    const userId = result.lastID;
    const token = jwt.sign({ userId }, SECRET_KEY, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: { id: userId, name, email }
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Database error during signup' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user.id }, SECRET_KEY, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Database error during login' });
  }
});

// Google Auth Simulation
app.post('/api/auth/google', async (req, res) => {
  const { email, name, googleId } = req.body;

  if (!email || !name) {
    return res.status(400).json({ error: 'Missing name or email from Google payload' });
  }

  try {
    let user = await db.get('SELECT * FROM users WHERE email = ?', [email]);

    if (!user) {
      // Create user with a dummy password
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(googleId || Math.random().toString(36), salt);
      
      const result = await db.run(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, passwordHash]
      );
      
      user = { id: result.lastID, name, email };
    }

    const token = jwt.sign({ userId: user.id }, SECRET_KEY, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error('Google Auth simulation error:', err);
    res.status(500).json({ error: 'Database error during Google login' });
  }
});

// --- DEVICE CRUD ROUTERS (All protected by authenticateToken) ---

// Get all devices
app.get('/api/devices', authenticateToken, async (req, res) => {
  try {
    const devices = await db.query('SELECT * FROM devices WHERE user_id = ? ORDER BY created_at DESC', [req.userId]);
    res.json(devices);
  } catch (err) {
    console.error('Fetch devices error:', err);
    res.status(500).json({ error: 'Failed to retrieve devices' });
  }
});

// Add new device
app.post('/api/devices', authenticateToken, async (req, res) => {
  const { name, type, status, ip_address, description, pairing_code } = req.body;

  if (!name || !type || !status || !ip_address) {
    return res.status(400).json({ error: 'Name, Type, Status, and IP Address are required' });
  }

  // Generate pairing code if none provided
  const finalPairingCode = pairing_code || `DEV-${type.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    // Check if pairing code already exists
    const existing = await db.get('SELECT * FROM devices WHERE pairing_code = ?', [finalPairingCode]);
    if (existing) {
      return res.status(400).json({ error: `A device with pairing code '${finalPairingCode}' already exists.` });
    }

    const result = await db.run(
      'INSERT INTO devices (name, type, status, ip_address, description, pairing_code, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, type, status, ip_address, description || '', finalPairingCode, req.userId]
    );

    const newDevice = await db.get('SELECT * FROM devices WHERE id = ?', [result.lastID]);
    res.status(201).json(newDevice);
  } catch (err) {
    console.error('Add device error:', err);
    res.status(500).json({ error: 'Failed to save device to database' });
  }
});

// Modify device
app.put('/api/devices/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, type, status, ip_address, description, pairing_code } = req.body;

  if (!name || !type || !status || !ip_address) {
    return res.status(400).json({ error: 'Name, Type, Status, and IP Address are required' });
  }

  try {
    // Verify device ownership
    const device = await db.get('SELECT * FROM devices WHERE id = ? AND user_id = ?', [id, req.userId]);
    if (!device) {
      return res.status(404).json({ error: 'Device not found or access denied' });
    }

    // Check pairing code duplicate if changing it
    if (pairing_code && pairing_code !== device.pairing_code) {
      const existing = await db.get('SELECT * FROM devices WHERE pairing_code = ? AND id != ?', [pairing_code, id]);
      if (existing) {
        return res.status(400).json({ error: `Pairing code '${pairing_code}' is already assigned to another device.` });
      }
    }

    await db.run(
      'UPDATE devices SET name = ?, type = ?, status = ?, ip_address = ?, description = ?, pairing_code = ? WHERE id = ?',
      [name, type, status, ip_address, description || '', pairing_code || device.pairing_code, id]
    );

    const updatedDevice = await db.get('SELECT * FROM devices WHERE id = ?', [id]);
    res.json(updatedDevice);
  } catch (err) {
    console.error('Modify device error:', err);
    res.status(500).json({ error: 'Failed to update device details' });
  }
});

// Delete device
app.delete('/api/devices/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    // Verify device ownership
    const device = await db.get('SELECT * FROM devices WHERE id = ? AND user_id = ?', [id, req.userId]);
    if (!device) {
      return res.status(404).json({ error: 'Device not found or access denied' });
    }

    await db.run('DELETE FROM devices WHERE id = ?', [id]);
    res.json({ message: 'Device successfully removed', id: parseInt(id) });
  } catch (err) {
    console.error('Delete device error:', err);
    res.status(500).json({ error: 'Failed to delete device' });
  }
});

// Pair device via QR Code Payload
app.post('/api/devices/pair-qr', authenticateToken, async (req, res) => {
  const { name, type, status, ip_address, description, pairing_code } = req.body;

  if (!pairing_code) {
    return res.status(400).json({ error: 'Invalid QR payload: Missing pairing code' });
  }

  const finalName = name || `QR Device ${pairing_code.split('-').pop() || ''}`;
  const finalType = type || 'Sensor';
  const finalStatus = status || 'Online';
  const finalIp = ip_address || '192.168.1.100';

  try {
    // Check if code is already registered
    const existing = await db.get('SELECT * FROM devices WHERE pairing_code = ?', [pairing_code]);
    if (existing) {
      // If it exists, let's update ownership and/or details, or just tell user it's already paired
      if (existing.user_id === req.userId) {
        return res.status(400).json({ error: 'This device is already paired to your account.' });
      } else {
        // Claim the device for this user
        await db.run('UPDATE devices SET user_id = ? WHERE id = ?', [req.userId, existing.id]);
        const updated = await db.get('SELECT * FROM devices WHERE id = ?', [existing.id]);
        return res.json({ message: 'Device pairing claimed successfully', device: updated });
      }
    }

    // Otherwise insert new device
    const result = await db.run(
      'INSERT INTO devices (name, type, status, ip_address, description, pairing_code, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [finalName, finalType, finalStatus, finalIp, description || 'Paired via QR scan', pairing_code, req.userId]
    );

    const pairedDevice = await db.get('SELECT * FROM devices WHERE id = ?', [result.lastID]);
    res.status(201).json({ message: 'Device paired successfully', device: pairedDevice });
  } catch (err) {
    console.error('Pair QR error:', err);
    res.status(500).json({ error: 'Failed to pair device via QR code payload' });
  }
});

// Start server and verify db
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
