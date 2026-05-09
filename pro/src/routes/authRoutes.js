const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/request-code', authController.requestCode);
router.post('/verify-code', authController.verifyCode);
router.post('/resend-code', authController.resendCode);
router.get('/me', authMiddleware, authController.getProfile);

module.exports = router;
