const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'emergency_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test database connection
app.get('/test-db', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1+1 AS result');
        res.json({ success: true, message: 'Database connected!', result: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

// Test API
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is working!' });
});

// ============ AUTH ROUTES ============
app.post('/api/auth/signup', async (req, res) => {
    const { name, email, phone, password } = req.body;
    
    try {
        const [result] = await pool.query(
            'INSERT INTO users (name, email, phone, password, user_type) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone, password, 'user']
        );
        res.json({ success: true, userId: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { phone, password } = req.body;
    
    try {
        const [users] = await pool.query(
            'SELECT * FROM users WHERE phone = ? AND password = ?',
            [phone, password]
        );
        
        if (users.length > 0) {
            res.json({ success: true, user: users[0] });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============ EMERGENCY ROUTES ============
app.post('/api/emergency/report', async (req, res) => {
    const { emergency_type, location, description, user_id } = req.body;
    
    try {
        const [result] = await pool.query(
            `INSERT INTO emergencies 
             (user_id, emergency_type, severity, location_lat, location_lng, location_address, user_description, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id, emergency_type, 'moderate', location?.lat || 0, location?.lng || 0, 
             location?.address || '', description, 'pending']
        );
        
        res.json({ 
            success: true, 
            emergency_id: result.insertId,
            message: 'Emergency reported successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/emergency/status/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        const [emergencies] = await pool.query(
            'SELECT * FROM emergencies WHERE id = ?',
            [id]
        );
        
        if (emergencies.length > 0) {
            res.json({ success: true, emergency: emergencies[0] });
        } else {
            res.status(404).json({ success: false, message: 'Emergency not found' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============ CONTACTS ROUTES ============
app.get('/api/contacts/:userId', async (req, res) => {
    const { userId } = req.params;
    
    try {
        const [contacts] = await pool.query(
            'SELECT * FROM emergency_contacts WHERE user_id = ?',
            [userId]
        );
        res.json({ success: true, contacts });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/contacts/add', async (req, res) => {
    const { user_id, name, phone, relation } = req.body;
    
    try {
        const [result] = await pool.query(
            'INSERT INTO emergency_contacts (user_id, name, phone, relation) VALUES (?, ?, ?, ?)',
            [user_id, name, phone, relation]
        );
        res.json({ success: true, contactId: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============ RESPONDERS ROUTES ============
app.get('/api/responders', async (req, res) => {
    try {
        const [responders] = await pool.query('SELECT * FROM responders WHERE status = "available"');
        res.json({ success: true, responders });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📍 Test: http://localhost:${PORT}/health`);
});