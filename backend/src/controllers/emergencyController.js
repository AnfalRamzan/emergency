const pool = require('../models/db');
const axios = require('axios');
const { sendSMS } = require('../utils/smsService');

// Report Emergency
exports.reportEmergency = async (req, res) => {
  const { emergency_type, location, description, user_id } = req.body;
  
  try {
    // 1. Call AI for classification
    const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/analyze`, {
      text: description,
      emergency_type
    });
    
    const { severity, is_fake, confidence } = aiResponse.data;
    
    if (is_fake && confidence > 0.7) {
      return res.json({ 
        success: false, 
        message: 'Alert flagged as possible false alarm',
        requires_confirmation: true
      });
    }
    
    // 2. Save to database
    const [result] = await pool.query(
      `INSERT INTO emergencies 
       (user_id, emergency_type, severity, location_lat, location_lng, 
        location_address, user_description, ai_confidence, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id, emergency_type, severity, location.lat, location.lng,
       location.address || '', description, confidence, 'pending']
    );
    
    const emergency_id = result.insertId;
    
    // 3. Find nearest responder
    const [responders] = await pool.query(
      `SELECT * FROM responders 
       WHERE responder_type = ? AND status = 'available' 
       ORDER BY 
         (6371 * acos(cos(radians(?)) * cos(radians(current_lat)) * 
          cos(radians(current_lng) - radians(?)) + 
          sin(radians(?)) * sin(radians(current_lat)))) ASC 
       LIMIT 1`,
      [emergency_type === 'accident' ? 'ambulance' : 
       emergency_type === 'fire' ? 'fire' : 
       emergency_type === 'crime' ? 'police' : 'ambulance',
       location.lat, location.lng, location.lat]
    );
    
    if (responders.length > 0) {
      // Assign responder
      await pool.query(
        `INSERT INTO emergency_responders (emergency_id, responder_id, status) 
         VALUES (?, ?, ?)`,
        [emergency_id, responders[0].id, 'assigned']
      );
      
      // Update responder status
      await pool.query(
        `UPDATE responders SET status = 'busy' WHERE id = ?`,
        [responders[0].id]
      );
      
      // Send SMS to responder
      await sendSMS(
        responders[0].phone,
        `🚨 EMERGENCY ALERT: ${emergency_type.toUpperCase()} at ${location.address || 'unknown location'}. Severity: ${severity}. Respond immediately.`
      );
    }
    
    // 4. Get emergency contacts
    const [contacts] = await pool.query(
      'SELECT * FROM emergency_contacts WHERE user_id = ?',
      [user_id]
    );
    
    // 5. Send SMS to contacts
    for (const contact of contacts) {
      await sendSMS(
        contact.phone,
        `🚨 Emergency Alert: Your contact has reported a ${emergency_type} emergency. Location: ${location.address || 'click link'}. Help is on the way.`
      );
    }
    
    res.json({
      success: true,
      emergency_id,
      severity,
      responder_assigned: responders.length > 0,
      contacts_notified: contacts.length
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get Emergency Status
exports.getEmergencyStatus = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [emergencies] = await pool.query(
      `SELECT e.*, 
              er.responder_id, er.status as responder_status,
              r.name as responder_name, r.phone as responder_phone,
              r.vehicle_number
       FROM emergencies e
       LEFT JOIN emergency_responders er ON e.id = er.emergency_id
       LEFT JOIN responders r ON er.responder_id = r.id
       WHERE e.id = ?`,
      [id]
    );
    
    if (emergencies.length === 0) {
      return res.status(404).json({ message: 'Emergency not found' });
    }
    
    // Get location history
    const [history] = await pool.query(
      'SELECT latitude, longitude, recorded_at FROM location_history WHERE emergency_id = ? ORDER BY recorded_at DESC',
      [id]
    );
    
    res.json({
      emergency: emergencies[0],
      location_history: history
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update Responder Location (for tracking)
exports.updateResponderLocation = async (req, res) => {
  const { emergency_id, responder_id, lat, lng } = req.body;
  
  try {
    // Save location history
    await pool.query(
      `INSERT INTO location_history (emergency_id, responder_id, latitude, longitude) 
       VALUES (?, ?, ?, ?)`,
      [emergency_id, responder_id, lat, lng]
    );
    
    // Update responder current location
    await pool.query(
      `UPDATE responders SET current_lat = ?, current_lng = ? WHERE id = ?`,
      [lat, lng, responder_id]
    );
    
    res.json({ success: true });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};