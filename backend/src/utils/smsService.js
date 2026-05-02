const twilio = require('twilio');

let client = null;

try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
} catch (error) {
  console.log('Twilio not configured - SMS will be logged only');
}

const sendSMS = async (to, message) => {
  console.log(`📱 SMS to ${to}: ${message}`);
  
  if (client && process.env.TWILIO_PHONE_NUMBER) {
    try {
      const result = await client.messages.create({
        body: message,
        to: to,
        from: process.env.TWILIO_PHONE_NUMBER
      });
      console.log(`SMS sent: ${result.sid}`);
      return { success: true, sid: result.sid };
    } catch (error) {
      console.error('SMS failed:', error);
      return { success: false, error: error.message };
    }
  }
  
  return { success: true, mock: true };
};

module.exports = { sendSMS };