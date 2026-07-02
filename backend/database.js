const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'devices.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
  }
});

// Initialize database schema
db.serialize(() => {
  // Create Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Devices table
  db.run(`
    CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      ip_address TEXT NOT NULL,
      description TEXT,
      pairing_code TEXT UNIQUE,
      user_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Seed default user and devices if empty
  db.get('SELECT count(*) as count FROM users', [], (err, row) => {
    if (err) {
      console.error('Error checking users count:', err);
      return;
    }

    if (row.count === 0) {
      console.log('Seeding default user...');
      const salt = bcrypt.genSaltSync(10);
      const hash = bcrypt.hashSync('password123', salt);
      
      db.run(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        ['Admin User', 'admin@example.com', hash],
        function (err) {
          if (err) {
            console.error('Failed to seed default user:', err);
            return;
          }
          const defaultUserId = this.lastID;
          console.log(`Default user seeded with ID ${defaultUserId}. Email: admin@example.com, Password: password123`);

          // Seed default devices for the user
          seedDevices(defaultUserId);
        }
      );
    } else {
      // If users exist but maybe some devices need seeding
      db.get('SELECT id FROM users WHERE email = ?', ['admin@example.com'], (err, userRow) => {
        if (userRow) {
          db.get('SELECT count(*) as count FROM devices WHERE user_id = ?', [userRow.id], (err, devRow) => {
            if (devRow && devRow.count === 0) {
              console.log('Seeding default devices for admin...');
              seedDevices(userRow.id);
            }
          });
        }
      });
    }
  });
});

function seedDevices(userId) {
  const devices = [
    {
      name: 'Smart Thermostat XL',
      type: 'Sensor',
      status: 'Online',
      ip_address: '192.168.1.50',
      description: 'Main office temperature control',
      pairing_code: 'DEV-TEMP-4829'
    },
    {
      name: 'Lobby Security Camera',
      type: 'Camera',
      status: 'Online',
      ip_address: '192.168.1.101',
      description: 'Entrance lobby monitoring',
      pairing_code: 'DEV-CAM-9182'
    },
    {
      name: 'Smart Water Valve',
      type: 'Actuator',
      status: 'Offline',
      ip_address: '192.168.1.62',
      description: 'Water pipe shutoff valve',
      pairing_code: 'DEV-VALVE-3021'
    },
    {
      name: 'Edge Gateway v2',
      type: 'Gateway',
      status: 'Maintenance',
      ip_address: '192.168.1.1',
      description: 'Primary field edge gateway',
      pairing_code: 'DEV-GATEWAY-001'
    }
  ];

  const stmt = db.prepare('INSERT INTO devices (name, type, status, ip_address, description, pairing_code, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)');
  
  devices.forEach((dev) => {
    stmt.run([dev.name, dev.type, dev.status, dev.ip_address, dev.description, dev.pairing_code, userId], (err) => {
      if (err) {
        console.error(`Error seeding device ${dev.name}:`, err.message);
      }
    });
  });
  
  stmt.finalize(() => {
    console.log('Default devices seeded successfully.');
  });
}

module.exports = {
  db,
  // Helper to run query and return a promise
  query: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },
  run: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve(this);
      });
    });
  },
  get: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
};
