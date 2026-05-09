const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    codeHash: {
      type: String,
      default: null
    },
    codeExpiresAt: {
      type: Date,
      default: null
    },
    verified: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

userSchema.index({ phone: 1 });

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
