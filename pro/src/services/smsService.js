const Twilio = require('twilio');
const config = require('../config');

const isTwilioConfigured = Boolean(
  config.twilio.accountSid?.startsWith('AC') &&
  config.twilio.authToken &&
  config.twilio.verifyServiceSid
);

let twilioClient;
if (isTwilioConfigured) {
  twilioClient = Twilio(config.twilio.accountSid, config.twilio.authToken);
}

/**
 * Send verification code via Twilio Verify Service.
 * Twilio Verify is specifically designed for OTP/verification use cases.
 * Trial accounts don't have SMS restrictions with Verify Service.
 * 
 * @param {string} to - Phone number (E.164 format: +country code + number)
 * @param {string} code - Verification code to send
 * @returns {Promise}
 */
async function sendSms(to, code) {
  if (isTwilioConfigured) {
    try {
      // Use Twilio Verify Service which works with trial accounts
      const verification = await twilioClient.verify.v2
        .services(config.twilio.verifyServiceSid)
        .verifications.create({
          to,
          channel: 'sms'
        });

      console.info('[SMS Service] Verification sent via Twilio Verify to', to);
      console.info('[Code stored in Twilio] - User must receive SMS and reply');
      
      return { 
        sid: verification.sid, 
        to,
        status: verification.status,
        method: 'twilio-verify'
      };
    } catch (error) {
      console.error('[SMS Error]', error.message);
      console.info('[SMS Fallback] Code for', to, ':', code);
      return Promise.resolve({ 
        sid: 'fallback-sms', 
        to, 
        body: code,
        fallback: true,
        error: error.message
      });
    }
  }

  // Fallback: log to console for development
  console.info('[SMS Development Mode] Verification code for', to, ':', code);
  console.info('[Note] To use real SMS, configure TWILIO_VERIFY_SERVICE_SID in .env');
  return Promise.resolve({ 
    sid: 'dev-sms', 
    to, 
    code,
    fallback: true,
    message: 'Development mode - code shown in API response and console'
  });
}

module.exports = { sendSms };
