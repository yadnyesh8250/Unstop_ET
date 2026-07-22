import db from './db.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export async function initDatabase() {
  console.log('Initializing database tables...');
  
  try {
    // 1. Create users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        username VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('admin', 'engineer', 'manager', 'compliance') DEFAULT 'engineer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    console.log('✔ Table "users" verified/created.');

    // 2. Create sessions table
    await db.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        refresh_token VARCHAR(512) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log('✔ Table "sessions" verified/created.');

    // 3. Create file_metadata table
    await db.query(`
      CREATE TABLE IF NOT EXISTS file_metadata (
        id VARCHAR(36) PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        size_bytes INT NOT NULL,
        s3_path VARCHAR(512) NOT NULL,
        uploaded_by VARCHAR(36),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `);

    // Schema Evolution: Add version, status, and graph evolution columns if not present
    try {
      await db.query('ALTER TABLE file_metadata ADD COLUMN version INT DEFAULT 1');
    } catch (err) {}
    try {
      await db.query("ALTER TABLE file_metadata ADD COLUMN status VARCHAR(50) DEFAULT 'Grounded'");
    } catch (err) {}
    try {
      await db.query('ALTER TABLE file_metadata ADD COLUMN nodes_added INT DEFAULT 0');
    } catch (err) {}
    try {
      await db.query('ALTER TABLE file_metadata ADD COLUMN relations_added INT DEFAULT 0');
    } catch (err) {}
    
    console.log('✔ Table "file_metadata" verified/created (schema active).');
    
    // Seed default users if table is empty
    const [[{ count }]] = await db.query('SELECT COUNT(*) as count FROM users');
    if (count === 0) {
      console.log('Seeding default enterprise users...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Password@123', salt);
      
      const seedUsers = [
        { id: uuidv4(), name: 'Admin User', email: 'admin@indusbrain.com', role: 'admin' },
        { id: uuidv4(), name: 'Plant Engineer', email: 'engineer@indusbrain.com', role: 'engineer' },
        { id: uuidv4(), name: 'Operations Manager', email: 'manager@indusbrain.com', role: 'manager' },
        { id: uuidv4(), name: 'Compliance Officer', email: 'compliance@indusbrain.com', role: 'compliance' }
      ];
      
      for (const u of seedUsers) {
        await db.query(
          'INSERT INTO users (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
          [u.id, u.name, u.email, hashedPassword, u.role]
        );
        console.log(`Seeded user: ${u.email} (${u.role})`);
      }
    }
    
    console.log('Database initialization completed successfully.');
  } catch (error) {
    console.error('Database initialization failed:', error.message);
    throw error;
  }
}
