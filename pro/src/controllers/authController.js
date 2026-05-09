const User = require('../models/user');
const smsService = require('../services/smsService');
const verificationService = require('../services/verificationService');
const jwtService = require('../services/jwtService');
const Twilio = require('twilio');
const config = require('../config');

const useTwilioVerify = Boolean(
  config.twilio.accountSid?.startsWith('AC') &&
  config.twilio.authToken &&
  config.twilio.verifyServiceSid
);

let twilioClient;
if (useTwilioVerify) {
  twilioClient = Twilio(config.twilio.accountSid, config.twilio.authToken);
}

async function requestCode(req, res, next) {
  try {
    const { phone } = req.body;
    if (!phone || typeof phone !== 'string') {
      return res.status(400).json({ error: 'Valid phone number is required' });
    }

    const code = verificationService.generateCode();
    const codeHash = verificationService.hashCode(code);
    const codeExpiresAt = verificationService.getExpiration();

    const user = await User.findOneAndUpdate(
      { phone },
      {
        phone,
        codeHash,
        codeExpiresAt,
        verified: false
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await smsService.sendSms(phone, code);

    // In development/demo mode, return the code in response for testing.
    // Remove this in production where real SMS delivery is configured.
    return res.json({ 
      message: 'Verification code sent', 
      userId: user._id,
      code: process.env.NODE_ENV !== 'production' ? code : undefined,
      note: process.env.NODE_ENV !== 'production' ? 'Code shown for development only' : undefined
    });
  } catch (error) {
    next(error);
  }
}

async function verifyCode(req, res, next) {
  try {
    const { phone, code } = req.body;
    if (!phone || !code) {
      return res.status(400).json({ error: 'Phone and code are required' });
    }

    let user = await User.findOne({ phone });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // If Twilio Verify is configured, use Twilio to validate the code
    if (useTwilioVerify) {
      try {
        const verification = await twilioClient.verify.v2
          .services(config.twilio.verifyServiceSid)
          .verificationChecks.create({
            to: phone,
            code
          });

        if (verification.status !== 'approved') {
          return res.status(401).json({ error: 'Invalid or expired verification code' });
        }

        user.verified = true;
        user.codeHash = null;
        user.codeExpiresAt = null;
        await user.save();

        const token = jwtService.signToken({ userId: user._id, phone: user.phone });
        return res.json({ message: 'Phone verified successfully via Twilio', token });
      } catch (error) {
        console.error('[Twilio Verify Error]', error.message);
        return res.status(401).json({ error: 'Verification failed', details: error.message });
      }
    }

    // Fallback: Use database-stored code (development mode)
    if (!user.codeHash || verificationService.isCodeExpired(user.codeExpiresAt)) {
      return res.status(400).json({ error: 'Verification code is invalid or has expired' });
    }

    const providedCodeHash = verificationService.hashCode(code);
    if (providedCodeHash !== user.codeHash) {
      return res.status(401).json({ error: 'Incorrect verification code' });
    }

    user.verified = true;
    user.codeHash = null;
    user.codeExpiresAt = null;
    await user.save();

    const token = jwtService.signToken({ userId: user._id, phone: user.phone });
    return res.json({ message: 'Phone verified successfully', token });
  } catch (error) {
    next(error);
  }
}

async function resendCode(req, res, next) {
  try {
    const { phone } = req.body;
    if (!phone || typeof phone !== 'string') {
      return res.status(400).json({ error: 'Valid phone number is required' });
    }

    const code = verificationService.generateCode();
    const codeHash = verificationService.hashCode(code);
    const codeExpiresAt = verificationService.getExpiration();

    const user = await User.findOneAndUpdate(
      { phone },
      { codeHash, codeExpiresAt, verified: false },
      { upsert: true, new: true }
    );

    await smsService.sendSms(phone, code);
    return res.json({ 
      message: 'Verification code resent', 
      userId: user._id,
      code: process.env.NODE_ENV !== 'production' ? code : undefined,
      note: process.env.NODE_ENV !== 'production' ? 'Code shown for development only' : undefined
    });
  } catch (error) {
    next(error);
  }
}

async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.userId).select('-codeHash -codeExpiresAt');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  requestCode,
  verifyCode,
  resendCode,
  getProfile
};
