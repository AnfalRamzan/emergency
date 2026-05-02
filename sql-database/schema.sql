-- Database create karo
CREATE DATABASE emergency_db;
USE emergency_db;

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    user_type ENUM('user', 'responder', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. EMERGENCY CONTACTS TABLE
-- ============================================
CREATE TABLE emergency_contacts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    relation VARCHAR(50),
    is_primary BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- 3. EMERGENCIES TABLE (Main)
-- ============================================
CREATE TABLE emergencies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    emergency_type ENUM('accident', 'medical', 'fire', 'crime') NOT NULL,
    severity ENUM('minor', 'moderate', 'critical') NOT NULL,
    status ENUM('pending', 'dispatched', 'arrived', 'completed', 'fake') DEFAULT 'pending',
    location_lat DECIMAL(10, 8) NOT NULL,
    location_lng DECIMAL(11, 8) NOT NULL,
    location_address TEXT,
    user_description TEXT,
    ai_confidence DECIMAL(5, 4) DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================
-- 4. RESPONDERS TABLE (Ambulance/Fire/Police)
-- ============================================
CREATE TABLE responders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    responder_type ENUM('ambulance', 'fire', 'police') NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    vehicle_number VARCHAR(50),
    current_lat DECIMAL(10, 8),
    current_lng DECIMAL(11, 8),
    status ENUM('available', 'busy', 'offline') DEFAULT 'available',
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 5. EMERGENCY_RESPONDERS (Assignment Table)
-- ============================================
CREATE TABLE emergency_responders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emergency_id INT NOT NULL,
    responder_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    arrived_at TIMESTAMP NULL,
    status ENUM('assigned', 'enroute', 'arrived', 'completed') DEFAULT 'assigned',
    FOREIGN KEY (emergency_id) REFERENCES emergencies(id),
    FOREIGN KEY (responder_id) REFERENCES responders(id)
);

-- ============================================
-- 6. ALERTS TABLE (SMS Logs)
-- ============================================
CREATE TABLE alerts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emergency_id INT NOT NULL,
    sent_to VARCHAR(20) NOT NULL,
    sent_to_type ENUM('user', 'contact', 'responder', 'hospital') NOT NULL,
    message TEXT NOT NULL,
    status ENUM('sent', 'failed', 'pending') DEFAULT 'pending',
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (emergency_id) REFERENCES emergencies(id)
);

-- ============================================
-- 7. LOCATION_HISTORY TABLE (Tracking)
-- ============================================
CREATE TABLE location_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emergency_id INT NOT NULL,
    responder_id INT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (emergency_id) REFERENCES emergencies(id)
);

-- ============================================
-- 8. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(255),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================
-- INSERT SAMPLE DATA
-- ============================================

-- Sample Responders
INSERT INTO responders (responder_type, name, phone, vehicle_number, department, status) VALUES
('ambulance', 'City Hospital Ambulance', '03001234567', 'AMB-001', 'City Hospital', 'available'),
('ambulance', 'Emergency Rescue Unit', '03001234568', 'AMB-002', 'General Hospital', 'available'),
('fire', 'City Fire Brigade', '03001234569', 'FIR-001', 'Fire Station Main', 'available'),
('police', 'Police Response Unit', '03001234570', 'POL-001', 'Police Station', 'available');

-- Sample User (password: test123)
INSERT INTO users (name, email, phone, password, user_type) VALUES
('Test User', 'test@example.com', '03001234571', '$2b$10$...', 'user');

-- Sample Emergency Contacts
INSERT INTO emergency_contacts (user_id, name, phone, relation, is_primary) VALUES
(1, 'Father', '03001234572', 'Father', TRUE),
(1, 'Mother', '03001234573', 'Mother', FALSE);